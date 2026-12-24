import React, { useState } from "react";
import { motion } from "motion/react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import Footer from "../components/Footer";
import DeliveryNavbar from "../components/DeliveryNavbar";
import CraveCartLogo from "../components/CraveCartLogo";
import { LiquidButton } from "../components/LiquidButton";
import { SPRING_SNAPPY } from "../components/MotionPrimitives";

export default function DeliveryPerson() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("login");

  const [login, setLogin] = useState({
    email: "delivery@cravecart.com",
    password: "DeliveryPassword@123",
  });
  const [loadingLogin, setLoadingLogin] = useState(false);

  const updatelogin = (event) => {
    setLogin({ ...login, [event.target.name]: event.target.value });
  };

  const sendlogin = (event) => {
    event.preventDefault();
    setLoadingLogin(true);

    api
      .post("/delivery/login", login)
      .then((res) => {
        toast.success(res.data.message || "Welcome back, Driver!");
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("id", res.data.id);
        localStorage.setItem("name", res.data.name || "Delivery Partner");
        setTimeout(() => navigate("/delivery/order"), 1000);
      })
      .catch((err) => {
        setLoadingLogin(false);
        toast.error(err.response?.data?.message || "Invalid credentials");
      });
  };

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    phonenumber: "",
    address: "",
  });
  const [loadingSignup, setLoadingSignup] = useState(false);

  const [errormsg, setErrormsg] = useState({
    email: false,
    password: false,
    phonenumber: false,
  });

  const update = (event) => {
    setUser({ ...user, [event.target.name]: event.target.value });
  };

  const send = (event) => {
    event.preventDefault();

    const strongPasswordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      return setErrormsg((prev) => ({ ...prev, email: true }));
    } else {
      setErrormsg((prev) => ({ ...prev, email: false }));
    }

    if (!strongPasswordRegex.test(user.password)) {
      return setErrormsg((prev) => ({ ...prev, password: true }));
    } else {
      setErrormsg((prev) => ({ ...prev, password: false }));
    }

    if (!/^\d{10}$/.test(user.phonenumber)) {
      return setErrormsg((prev) => ({ ...prev, phonenumber: true }));
    } else {
      setErrormsg((prev) => ({ ...prev, phonenumber: false }));
    }

    setLoadingSignup(true);
    api
      .post("/delivery/signin", user)
      .then((res) => {
        setLoadingSignup(false);
        toast.success(res.data.message || "Registration Success! Please login.");
        setActiveTab("login");
      })
      .catch((err) => {
        setLoadingSignup(false);
        toast.error("Email Already Exists Or " + (err.response?.data?.message || err.message));
      });
  };

  const lightInputStyle = {
    backgroundColor: "#F8FAFC",
    border: "1px solid rgba(15, 23, 42, 0.12)",
    color: "#0F172A",
    fontSize: "0.94rem",
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-transparent position-relative">
      <DeliveryNavbar />

      <div
        className="position-relative flex-grow-1 d-flex align-items-center px-3 pb-5"
        style={{ paddingTop: "100px", minHeight: "100vh", zIndex: 2 }}
      >
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            {/* Left Column: Light Glass Driver Auth Card */}
            <div className="col-12 col-lg-5">
              {activeTab === "login" ? (
                <motion.form
                  onSubmit={sendlogin}
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={SPRING_SNAPPY}
                  className="p-4 p-md-5 shadow-lg mx-auto"
                  style={{
                    maxWidth: "430px",
                    borderRadius: "24px",
                    backgroundColor: "rgba(255, 255, 255, 0.88)",
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    border: "1px solid rgba(255, 82, 0, 0.16)",
                  }}
                >
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span
                      className="rounded-circle d-inline-flex align-items-center justify-content-center"
                      style={{
                        width: "36px",
                        height: "36px",
                        backgroundColor: "rgba(255, 82, 0, 0.12)",
                        color: "#FF5200",
                        border: "1px solid rgba(255, 82, 0, 0.24)",
                      }}
                    >
                      <i className="bi bi-bicycle"></i>
                    </span>
                    <span className="small fw-bold text-primary text-uppercase" style={{ letterSpacing: "0.06em" }}>
                      Driver Fleet
                    </span>
                  </div>

                  <h2 className="fw-bold font-heading text-dark mb-1">Partner Sign in</h2>
                  <p className="small text-muted mb-4">
                    New rider?{" "}
                    <button
                      type="button"
                      onClick={() => setActiveTab("signup")}
                      className="btn btn-link p-0 text-primary fw-semibold text-decoration-underline align-baseline"
                      style={{ fontSize: "inherit" }}
                    >
                      Join the fleet
                    </button>
                  </p>

                  <div className="mb-3">
                    <input
                      type="email"
                      className="form-control px-4 py-3 rounded-pill shadow-none"
                      style={lightInputStyle}
                      placeholder="Fleet email address"
                      onChange={updatelogin}
                      name="email"
                      value={login.email}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <input
                      type="password"
                      className="form-control px-4 py-3 rounded-pill shadow-none"
                      style={lightInputStyle}
                      placeholder="Password"
                      onChange={updatelogin}
                      name="password"
                      value={login.password}
                      required
                    />
                  </div>

                  <LiquidButton
                    type="submit"
                    hoverScale={1.02}
                    disabled={loadingLogin}
                    className="w-100 rounded-pill py-3 fw-bold shadow-sm"
                    style={{
                      "--liquid-button-background-color": "#FF5200",
                      "--liquid-button-color": "#0F172A",
                      color: "#FFFFFF",
                      fontSize: "0.96rem",
                    }}
                  >
                    {loadingLogin ? (
                      <span>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Entering Dispatch Hub...
                      </span>
                    ) : (
                      "Go to Trips Hub"
                    )}
                  </LiquidButton>
                </motion.form>
              ) : (
                <motion.form
                  onSubmit={send}
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={SPRING_SNAPPY}
                  className="p-4 p-md-5 shadow-lg mx-auto"
                  style={{
                    maxWidth: "460px",
                    borderRadius: "24px",
                    backgroundColor: "rgba(255, 255, 255, 0.88)",
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    border: "1px solid rgba(255, 82, 0, 0.16)",
                  }}
                >
                  <h2 className="fw-bold font-heading text-dark mb-1">Join Rider Fleet</h2>
                  <p className="small text-muted mb-4">
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => setActiveTab("login")}
                      className="btn btn-link p-0 text-primary fw-semibold text-decoration-underline align-baseline"
                      style={{ fontSize: "inherit" }}
                    >
                      Sign in
                    </button>
                  </p>

                  <div className="row g-3">
                    <div className="col-12">
                      <input
                        type="text"
                        className="form-control px-4 py-2 rounded-pill shadow-none"
                        style={lightInputStyle}
                        placeholder="Full name"
                        name="name"
                        value={user.name}
                        onChange={update}
                        required
                      />
                    </div>
                    <div className="col-12 col-sm-6">
                      <input
                        type="email"
                        className={`form-control px-4 py-2 rounded-pill shadow-none ${
                          errormsg.email ? "border-danger" : ""
                        }`}
                        style={lightInputStyle}
                        placeholder="Email address"
                        name="email"
                        value={user.email}
                        onChange={update}
                        required
                      />
                      {errormsg.email && <small className="text-danger">Invalid email</small>}
                    </div>
                    <div className="col-12 col-sm-6">
                      <input
                        type="tel"
                        className={`form-control px-4 py-2 rounded-pill shadow-none ${
                          errormsg.phonenumber ? "border-danger" : ""
                        }`}
                        style={lightInputStyle}
                        placeholder="10-digit phone"
                        name="phonenumber"
                        value={user.phonenumber}
                        onChange={update}
                        required
                      />
                      {errormsg.phonenumber && <small className="text-danger">10 digits required</small>}
                    </div>
                    <div className="col-12">
                      <input
                        type="text"
                        className="form-control px-4 py-2 rounded-pill shadow-none"
                        style={lightInputStyle}
                        placeholder="Home base / operating neighborhood"
                        name="address"
                        value={user.address}
                        onChange={update}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <input
                        type="password"
                        className={`form-control px-4 py-2 rounded-pill shadow-none ${
                          errormsg.password ? "border-danger" : ""
                        }`}
                        style={lightInputStyle}
                        placeholder="Strong password (8+ chars, upper, digit, symbol)"
                        name="password"
                        value={user.password}
                        onChange={update}
                        required
                      />
                      {errormsg.password && (
                        <small className="text-danger d-block mt-1">
                          Needs 8+ chars, upper, lower, digit, and symbol.
                        </small>
                      )}
                    </div>
                    <div className="col-12 mt-3">
                      <LiquidButton
                        type="submit"
                        hoverScale={1.02}
                        disabled={loadingSignup}
                        className="w-100 rounded-pill py-3 fw-bold shadow-sm"
                        style={{
                          "--liquid-button-background-color": "#FF5200",
                          "--liquid-button-color": "#0F172A",
                          color: "#FFFFFF",
                          fontSize: "0.96rem",
                        }}
                      >
                        {loadingSignup ? (
                          <span>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Submitting Application...
                          </span>
                        ) : (
                          "Register & Start Delivering"
                        )}
                      </LiquidButton>
                    </div>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Right Column: Editorial Brand & Fleet Benefits */}
            <div className="col-12 col-lg-7 text-dark text-center text-lg-start ps-lg-5 d-none d-lg-block">
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="mb-3">
                  <CraveCartLogo variant="dark" size="lg" clickable={false} />
                </div>
                <span
                  className="badge rounded-pill px-3 py-2 mb-3 fw-semibold"
                  style={{
                    backgroundColor: "rgba(255, 82, 0, 0.1)",
                    color: "#FF5200",
                    border: "1px solid rgba(255, 82, 0, 0.22)",
                  }}
                >
                  CRAVECART DRIVER FLEET
                </span>
                <h1
                  className="fw-bold font-heading text-dark mb-3"
                  style={{
                    fontSize: "clamp(2.2rem, 3.8vw, 3.1rem)",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.12,
                  }}
                >
                  Deliver Happiness, <span className="text-primary">Earn on Your Terms.</span>
                </h1>
                <p className="lead text-muted mb-4" style={{ maxWidth: "460px" }}>
                  Accept trips near you with autonomous dispatch, earn transparent per-order payouts, and work whenever you choose.
                </p>

                <div className="d-flex flex-wrap gap-2">
                  {["Flexible Shifts", "Instant Payouts", "Live GPS Route Map"].map((chip) => (
                    <span
                      key={chip}
                      className="badge rounded-pill px-3 py-2 fw-semibold text-dark"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.8)",
                        border: "1px solid rgba(255, 82, 0, 0.2)",
                      }}
                    >
                      ✓ {chip}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
</div>
  );
}
