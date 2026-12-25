import React, { useCallback, useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Footer from "../components/Footer";
import DeliveryNavbar from "../components/DeliveryNavbar";
import api, { getSocket, getImageUrl } from "../config/api";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { SPRING_SNAPPY } from "../components/MotionPrimitives";
import { AnimatedSwitch } from "../components/AnimatedSwitch";
import { LiquidButton } from "../components/LiquidButton";
import DishLoader from "../components/DishLoader";

export default function DeliveryOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);
  const [activeOffer, setActiveOffer] = useState(null);
  const [remainingSecs, setRemainingSecs] = useState(0);

  // OTP Modal State
  const [otpModalOrder, setOtpModalOrder] = useState(null);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [completing, setCompleting] = useState(false);

  const deliveryPersonId = localStorage.getItem("id");
  const timerRef = useRef(null);

  const loadDeliveryOrders = useCallback(() => {
    if (!deliveryPersonId) return;
    api
      .get(`/delivery/order/${deliveryPersonId}`)
      .then((res) => {
        setOrders(res.data);
        setLoading(false);
      })
      .catch((err) => {
        toast.error("Failed to load assignments: " + (err.response?.data?.message || err.message));
        setLoading(false);
      });
  }, [deliveryPersonId]);

  const loadActiveOffers = useCallback(() => {
    if (!deliveryPersonId) return;
    api
      .get(`/delivery/offers/${deliveryPersonId}`)
      .then((res) => {
        if (res.data.hasOffer && res.data.offer) {
          setActiveOffer(res.data.offer);
          setRemainingSecs(res.data.offer.remainingSeconds || 45);
        } else {
          setActiveOffer(null);
        }
      })
      .catch(() => {});
  }, [deliveryPersonId]);

  // Offer countdown timer effect
  useEffect(() => {
    if (activeOffer && remainingSecs > 0) {
      timerRef.current = setInterval(() => {
        setRemainingSecs((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setActiveOffer(null);
            loadActiveOffers();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeOffer, remainingSecs, loadActiveOffers]);

  useEffect(() => {
    loadDeliveryOrders();
    loadActiveOffers();

    // Check delivery partner availability
    if (deliveryPersonId) {
      api
        .get(`/delivery/view/${deliveryPersonId}`)
        .then((res) => {
          setIsAvailable(Boolean(res.data.isAvailable));
        })
        .catch(() => {});
    }

    const socket = getSocket();
    if (deliveryPersonId) {
      socket.emit("join", `delivery_${deliveryPersonId}`);

      // High-priority delivery offer received via dispatch engine
      socket.on("delivery:offer_received", (data) => {
        toast.info(`New Delivery Offer from ${data.restaurantName || "Restaurant"}!`);
        setActiveOffer(data);
        setRemainingSecs(data.remainingSeconds || 45);
      });

      socket.on("delivery:offer_expired", () => {
        toast.warn("Offer expired. Looking for new trips...");
        setActiveOffer(null);
      });

      const onAssignmentConfirmed = () => {
        toast.success("Delivery confirmed and assigned to you!");
        setActiveOffer(null);
        loadDeliveryOrders();
      };

      socket.on("delivery:assignment_confirmed", onAssignmentConfirmed);
      socket.on("updatingDelivery", onAssignmentConfirmed);
      socket.on("delivery:assigned", onAssignmentConfirmed);

      socket.on("deliveryOrderUpdate", () => {
        loadDeliveryOrders();
      });

      socket.on("order:ready", () => {
        toast.info("Restaurant marked the food READY for pickup!");
        loadDeliveryOrders();
      });
    }

    // Background poll for offers every 8s if online
    const offerPoll = setInterval(() => {
      if (isAvailable) {
        loadActiveOffers();
      }
    }, 8000);

    return () => {
      clearInterval(offerPoll);
      if (deliveryPersonId) {
        socket.emit("leave", `delivery_${deliveryPersonId}`);
        socket.off("delivery:offer_received");
        socket.off("delivery:offer_expired");
        socket.off("delivery:assignment_confirmed");
        socket.off("updatingDelivery");
        socket.off("delivery:assigned");
        socket.off("deliveryOrderUpdate");
        socket.off("order:ready");
      }
    };
  }, [deliveryPersonId, isAvailable, loadActiveOffers, loadDeliveryOrders]);

  const toggleAvailability = () => {
    const nextState = !isAvailable;
    api
      .patch(`/delivery/availability/${deliveryPersonId}`, { isAvailable: nextState })
      .then((res) => {
        setIsAvailable(nextState);
        toast.success(res.data.message);
        if (!nextState) setActiveOffer(null);
        else loadActiveOffers();
      })
      .catch((err) => toast.error("Error: " + (err.response?.data?.message || err.message)));
  };

  const handleAcceptOffer = (orderId) => {
    api
      .post(`/delivery/offers/${orderId}/accept`, { deliveryPartnerId: deliveryPersonId })
      .then((res) => {
        toast.success(res.data.message || "Offer accepted!");
        setActiveOffer(null);
        loadDeliveryOrders();
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to accept offer. It may have expired.");
        setActiveOffer(null);
        loadActiveOffers();
      });
  };

  const handleDeclineOffer = (orderId) => {
    api
      .post(`/delivery/offers/${orderId}/decline`, { deliveryPartnerId: deliveryPersonId, reason: "Declined by rider" })
      .then((res) => {
        toast.info("Offer declined. Passing to next candidate.");
        setActiveOffer(null);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Error declining offer");
        setActiveOffer(null);
      });
  };

  const handleArrivedAtRestaurant = (orderId) => {
    api
      .post(`/delivery/order/${orderId}/arrived`, { deliveryPartnerId: deliveryPersonId })
      .then((res) => {
        toast.success(res.data.message || "Arrival recorded.");
        loadDeliveryOrders();
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  };

  const handleConfirmPickup = (orderId) => {
    api
      .post(`/delivery/order/${orderId}/pickup`, { deliveryPartnerId: deliveryPersonId })
      .then((res) => {
        toast.success(res.data.message || "Food picked up! Heading to customer.");
        loadDeliveryOrders();
      })
      .catch((err) => toast.error(err.response?.data?.message || err.message));
  };

  const handleCompleteDelivery = () => {
    if (!otpModalOrder) return;
    setCompleting(true);
    api
      .post(`/delivery/order/${otpModalOrder._id}/complete`, {
        deliveryPartnerId: deliveryPersonId,
        otp: enteredOtp.trim(),
      })
      .then((res) => {
        toast.success(res.data.message || "Order delivered successfully!");
        setOtpModalOrder(null);
        setEnteredOtp("");
        setCompleting(false);
        loadDeliveryOrders();
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Delivery completion failed. Check OTP.");
        setCompleting(false);
      });
  };

  const startSimulation = (orderId) => {
    api
      .post(`/delivery/simulate/${orderId}`)
      .then((res) => {
        toast.info(res.data.message);
        loadDeliveryOrders();
      })
      .catch((err) => toast.error("Simulation error: " + (err.response?.data?.message || err.message)));
  };

  return (
    <div className="bg-light min-vh-100 d-flex flex-column">
      <DeliveryNavbar />

      <div className="container py-4 flex-grow-1">
        {/* Availability Header */}
        <div className="card shadow-xs border-0 rounded-4 p-4 mb-4 bg-white">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-1 font-heading small mb-1">
                <i className="bi bi-bicycle me-1"></i> DRIVER OPERATIONS
              </span>
              <h3 className="fw-bold font-heading text-dark mb-1">Delivery Partner Dispatch Hub</h3>
              <p className="text-muted small mb-0">Autonomous dispatch, explicit trip offers & multi-stage delivery execution</p>
            </div>

            <div className="d-flex align-items-center gap-3">
              <span className={`badge px-3 py-2 rounded-pill font-heading fs-6 d-inline-flex align-items-center gap-2 ${isAvailable ? "bg-success" : "bg-secondary"}`}>
                <span className="spinner-grow spinner-grow-sm" style={{ width: "6px", height: "6px" }} />
                {isAvailable ? "Online (Taking Trips)" : "Offline (Paused)"}
              </span>
              <div className="px-3 py-2 rounded-pill border bg-light d-flex align-items-center">
                <AnimatedSwitch
                  checked={isAvailable}
                  onChange={toggleAvailability}
                  label={isAvailable ? "Accepting Trips" : "Paused"}
                  activeColor="#10B981"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Incoming Offer Card */}
        <AnimatePresence>
          {activeOffer && isAvailable && (
            <motion.div
              key={activeOffer.orderId}
              initial={{ opacity: 0, y: -20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="position-relative overflow-hidden shadow-lg p-4 p-md-4 mb-4"
              style={{
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.94)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 82, 0, 0.25)",
                boxShadow: "0 20px 44px -12px rgba(255, 82, 0, 0.16), 0 6px 16px -6px rgba(15, 23, 42, 0.08)",
              }}
            >
              <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-3">
                <div>
                  <span
                    className="badge rounded-pill px-3 py-1 mb-2 text-uppercase fw-bold font-heading d-inline-flex align-items-center gap-1"
                    style={{
                      backgroundColor: "rgba(255, 82, 0, 0.12)",
                      color: "#FF5200",
                      border: "1px solid rgba(255, 82, 0, 0.24)",
                      letterSpacing: "0.8px",
                    }}
                  >
                    <motion.span
                      animate={{ opacity: [1, 0.35, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                      className="d-inline-block rounded-circle"
                      style={{ width: "6px", height: "6px", backgroundColor: "#FF5200" }}
                    />
                    New Delivery Trip Offer
                  </span>
                  <h4 className="fw-bold font-heading mb-1 text-dark">{activeOffer.restaurantName}</h4>
                  <p className="text-muted small mb-0">
                    <i className="bi bi-geo-alt-fill text-primary me-1"></i> {activeOffer.restaurantAddress}
                  </p>
                </div>

                {/* Animated Countdown Ring */}
                <div className="d-flex flex-column align-items-center">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center mb-1"
                    style={{
                      width: "56px",
                      height: "56px",
                      background: "#FFF5F0",
                      border: "2.5px solid #FF5200",
                      color: "#FF5200",
                      fontWeight: 800,
                      fontSize: "18px",
                      boxShadow: "0 6px 16px -4px rgba(255, 82, 0, 0.28)",
                    }}
                  >
                    {remainingSecs}s
                  </div>
                  <small className="text-muted fw-semibold font-heading" style={{ fontSize: "11px" }}>
                    Acceptance Window
                  </small>
                </div>
              </div>

              <div className="row g-3 my-2">
                <div className="col-12 col-sm-4">
                  <div
                    className="p-3 rounded-4 h-100 text-center"
                    style={{ backgroundColor: "#F8FAFC", border: "1px solid rgba(15, 23, 42, 0.06)" }}
                  >
                    <small className="text-muted d-block font-heading mb-1">Deliver To</small>
                    <strong className="text-dark text-truncate d-block">
                      {activeOffer.customerAddress || "Customer Address"}
                    </strong>
                  </div>
                </div>
                <div className="col-12 col-sm-4">
                  <div
                    className="p-3 rounded-4 h-100 text-center"
                    style={{ backgroundColor: "#F8FAFC", border: "1px solid rgba(15, 23, 42, 0.06)" }}
                  >
                    <small className="text-muted d-block font-heading mb-1">Order Value</small>
                    <strong className="text-dark font-heading fs-5">₹{activeOffer.totalAmount}</strong>
                  </div>
                </div>
                <div className="col-12 col-sm-4">
                  <div
                    className="p-3 rounded-4 h-100 text-center"
                    style={{ backgroundColor: "#FFF5F0", border: "1px solid rgba(255, 82, 0, 0.16)" }}
                  >
                    <small className="text-primary d-block font-heading fw-semibold mb-1">
                      Estimated Rider Earnings
                    </small>
                    <strong className="text-primary fs-5 font-heading">
                      ₹{activeOffer.estimatedPayout || 65}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-end gap-2 mt-3 pt-2">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className="btn btn-light border rounded-pill px-4 py-2 font-heading fw-semibold text-secondary"
                  onClick={() => handleDeclineOffer(activeOffer.orderId)}
                >
                  Decline
                </motion.button>
                <LiquidButton
                  hoverScale={1.03}
                  onClick={() => handleAcceptOffer(activeOffer.orderId)}
                  className="rounded-pill px-4 px-sm-5 py-2 fw-bold font-heading shadow-sm flex-grow-1 flex-sm-grow-0"
                  style={{
                    "--liquid-button-background-color": "#FF5200",
                    "--liquid-button-color": "#0F172A",
                    color: "#FFFFFF",
                  }}
                >
                  <i className="bi bi-check-lg me-1"></i> Accept Trip (+₹{activeOffer.estimatedPayout || 65})
                </LiquidButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Assigned Orders Table */}
        <div
          className="shadow-sm border rounded-4 overflow-hidden p-3 p-sm-4"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            borderColor: "rgba(255, 82, 0, 0.14)",
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <h5 className="fw-bold font-heading text-dark mb-0">Assigned Trips & Active Lifecycle ({orders.length})</h5>
              <small className="text-muted">Lifecycle: Arrive at Kitchen → Confirm Pickup → OTP Handover</small>
            </div>
            <button
              className="btn btn-sm btn-crave-secondary rounded-pill px-3 font-heading d-inline-flex align-items-center gap-1"
              onClick={loadDeliveryOrders}
            >
              <i className="bi bi-arrow-clockwise"></i> Refresh Trips
            </button>
          </div>

          {loading ? (
            <DishLoader phrase="LOADING TRIPS" />
          ) : orders.length === 0 ? (
            <div className="text-center py-5">
              <div className="mx-auto text-muted mb-3 p-3 bg-light rounded-circle" style={{ width: "80px", height: "80px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="bi bi-bicycle fs-1 text-primary"></i>
              </div>
              <h5 className="mt-2 fw-bold font-heading text-dark">No active trips</h5>
              <p className="text-muted small mx-auto" style={{ maxWidth: "380px" }}>
                Ensure your driver status is set to "Online" above to receive incoming delivery requests in your zone.
              </p>
            </div>
          ) : (
            <div className="crave-table-container">
              <table className="crave-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Dish / Order</th>
                    <th>Customer & Address</th>
                    <th>Restaurant</th>
                    <th>Earnings</th>
                    <th>Kitchen State</th>
                    <th>Delivery State</th>
                    <th className="text-end">Rider Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order, index) => {
                    const dishName = order.menuid?.name || (order.items && order.items[0]?.name) || "Dish";
                    const dishImg = order.menuid?.image ? getImageUrl(order.menuid.image) : "";
                    const kitchenState = order.orderStatus || (order.status === "Delivered" ? "DELIVERED" : order.status === "Ready for Pickup" ? "READY_FOR_PICKUP" : "PREPARING");
                    const deliveryState = order.deliveryStatus || (order.status === "Delivered" ? "DELIVERED" : order.status === "Out for Delivery" ? "OUT_FOR_DELIVERY" : "ASSIGNED");

                    const isFoodReady = kitchenState === "READY_FOR_PICKUP" || kitchenState === "PICKED_UP" || kitchenState === "DELIVERED" || order.status === "Ready for Pickup";

                    return (
                      <tr key={order._id}>
                        <td className="text-muted small">{index + 1}</td>
                        <td>
                          <div className="d-flex align-items-center" style={{ minWidth: "180px" }}>
                            <img
                              src={
                                dishImg ||
                                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&auto=format&fit=crop&q=60"
                              }
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src =
                                  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&auto=format&fit=crop&q=60";
                              }}
                              alt={dishName}
                              className="rounded-3 shadow-xs object-fit-cover me-2 flex-shrink-0"
                              style={{ width: "44px", height: "44px" }}
                            />
                            <div className="min-w-0">
                              <span
                                className="fw-bold font-heading text-dark d-block text-truncate"
                                style={{ maxWidth: "170px" }}
                                title={dishName}
                              >
                                {dishName}
                              </span>
                              <small className="text-muted font-monospace">#{order._id.slice(-6).toUpperCase()}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="fw-semibold text-dark">{order.userid?.name || "Customer"}</span>
                          <small className="d-block text-muted text-truncate" style={{ maxWidth: "200px" }}>
                            <i className="bi bi-geo-alt text-danger me-1"></i> {order.address}
                          </small>
                        </td>
                        <td>
                          <span className="fw-semibold text-dark">{order.menuid?.restaurantid?.name || "Kitchen"}</span>
                          <small className="d-block text-muted text-truncate" style={{ maxWidth: "160px" }}>
                            {order.menuid?.restaurantid?.address || "Pickup Point"}
                          </small>
                        </td>
                        <td className="fw-bold font-heading text-success">
                          ₹{Math.round(45 + (order.deliveryFee || 50) * 0.7)}
                        </td>
                        <td>
                          <span
                            className={`badge px-2 py-1 rounded-pill font-heading ${
                              kitchenState === "READY_FOR_PICKUP"
                                ? "bg-success bg-opacity-10 text-success border border-success"
                                : kitchenState === "PREPARING"
                                ? "bg-warning bg-opacity-10 text-dark border border-warning"
                                : "bg-light text-dark border"
                            }`}
                          >
                            {kitchenState}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`badge px-2 py-1 rounded-pill font-heading ${
                              deliveryState === "DELIVERED"
                                ? "bg-success"
                                : deliveryState === "OUT_FOR_DELIVERY"
                                ? "bg-primary"
                                : deliveryState === "ARRIVED_AT_RESTAURANT"
                                ? "bg-info text-dark"
                                : "bg-secondary"
                            }`}
                          >
                            {deliveryState}
                          </span>
                        </td>
                        <td className="text-end" style={{ whiteSpace: "nowrap" }}>
                          <div className="d-inline-flex justify-content-end align-items-center gap-2">
                            {/* Stage 1: Rider assigned -> Needs to arrive at restaurant */}
                            {deliveryState === "ASSIGNED" && (
                              <button
                                className="btn btn-sm btn-crave-primary rounded-pill px-3 py-1 fw-semibold font-heading d-inline-flex align-items-center gap-1"
                                onClick={() => handleArrivedAtRestaurant(order._id)}
                              >
                                <i className="bi bi-geo-alt-fill"></i>
                                <span>Arrived</span>
                              </button>
                            )}

                            {/* Stage 2: Rider arrived at restaurant -> Can pick up once food is ready */}
                            {deliveryState === "ARRIVED_AT_RESTAURANT" && (
                              isFoodReady ? (
                                <button
                                  className="btn btn-sm btn-crave-primary rounded-pill px-3 py-1 fw-semibold font-heading shadow-xs d-inline-flex align-items-center gap-1"
                                  onClick={() => handleConfirmPickup(order._id)}
                                >
                                  <i className="bi bi-box-seam"></i>
                                  <span>Pick Up</span>
                                </button>
                              ) : (
                                <span
                                  className="badge rounded-pill bg-warning bg-opacity-10 text-dark border border-warning px-3 py-2 font-heading d-inline-flex align-items-center gap-1"
                                  title="Food is still being prepared by restaurant"
                                >
                                  <span className="spinner-border spinner-border-sm" style={{ width: "10px", height: "10px" }} />
                                  Cooking...
                                </span>
                              )
                            )}

                            {/* Stage 3: Out for delivery -> Enter OTP and complete */}
                            {(deliveryState === "OUT_FOR_DELIVERY" || deliveryState === "PICKED_UP") && (
                              <>
                                <button
                                  className="btn btn-sm btn-success rounded-pill px-3 py-1 fw-semibold font-heading shadow-xs d-inline-flex align-items-center gap-1"
                                  onClick={() => {
                                    setOtpModalOrder(order);
                                    setEnteredOtp("");
                                  }}
                                >
                                  <i className="bi bi-check-lg"></i>
                                  <span>Handover PIN</span>
                                </button>
                                <button
                                  className="btn btn-sm btn-crave-secondary rounded-pill px-2 py-1 font-heading d-inline-flex align-items-center gap-1"
                                  title="Broadcast simulated GPS route"
                                  onClick={() => startSimulation(order._id)}
                                >
                                  <i className="bi bi-broadcast text-warning"></i>
                                  <span>Demo GPS</span>
                                </button>
                              </>
                            )}

                            {deliveryState === "DELIVERED" && (
                              <span className="badge bg-success bg-opacity-10 text-success border border-success px-3 py-2 rounded-pill font-heading">
                                Completed
                              </span>
                            )}

                            <Link
                              to={`/orders/track/${order._id}`}
                              className="btn btn-sm btn-light border rounded-pill px-3 py-1 font-heading d-inline-flex align-items-center gap-1 text-dark"
                              title="Open Live Route Map"
                            >
                              <i className="bi bi-map text-primary"></i>
                              <span>Map</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delivery Confirmation OTP Modal */}
      {otpModalOrder && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          style={{ background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(6px)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-xl p-4 bg-white">
              <div className="modal-header border-0 pb-0">
                <div className="d-flex align-items-center gap-2">
                  <div className="bg-success bg-opacity-10 text-success p-2 rounded-circle">
                    <i className="bi bi-shield-lock-fill fs-5"></i>
                  </div>
                  <h5 className="modal-title fw-bold font-heading text-dark">Confirm Delivery Handover</h5>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setOtpModalOrder(null)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body text-center py-4">
                <p className="text-muted small mb-3">
                  Ask customer <strong>{otpModalOrder.userid?.name || "Customer"}</strong> for their 4-digit verification PIN displayed on their live tracking screen.
                </p>

                <div className="d-flex justify-content-center mb-3">
                  <input
                    type="text"
                    maxLength="6"
                    className="form-control text-center fs-2 fw-bold font-monospace rounded-3 border-primary"
                    style={{ width: "220px", letterSpacing: "8px" }}
                    placeholder="••••"
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    autoFocus
                  />
                </div>
                <small className="text-muted d-block">
                  Order #{otpModalOrder._id.slice(-6).toUpperCase()} • {otpModalOrder.address}
                </small>
              </div>
              <div className="modal-footer border-0 pt-0 d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-crave-secondary rounded-pill px-4"
                  onClick={() => setOtpModalOrder(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success rounded-pill px-4 fw-bold font-heading"
                  disabled={completing}
                  onClick={handleCompleteDelivery}
                >
                  {completing ? "Verifying PIN..." : "Confirm Handover"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
<Footer />
    </div>
  );
}
