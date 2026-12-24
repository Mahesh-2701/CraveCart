import React, { useState } from "react";
import { motion } from "motion/react";
import api from "../config/api";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import CraveCartLogo from "./CraveCartLogo";
import OAuthButtons from "./OAuthButtons";
import { LiquidButton } from "./LiquidButton";
import { SPRING_SNAPPY } from "./MotionPrimitives";

export default function UserSigin() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    phonenumber: "",
    address: "",
    city: "",
    pincode: "",
  });
  const [loading, setLoading] = useState(false);

  const [errormsg, setErrormsg] = useState({
    email: false,
    password: false,
    phonenumber: false,
    pincode: false,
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

    if (!/^\d{6}$/.test(user.pincode)) {
      return setErrormsg((prev) => ({ ...prev, pincode: true }));
    } else {
      setErrormsg((prev) => ({ ...prev, pincode: false }));
    }

    setLoading(true);
    api
      .post("/user/signin", user)
      .then((res) => {
        setLoading(false);
        toast.success(res.data.message || "Registration Success! Please Login.");
        setTimeout(() => navigate("/user/login"), 1200);
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.response?.data?.message || "Email already exists or server error.");
      });
  };

  const lightInputStyle = {
    backgroundColor: "#F8FAFC",
    border: "1px solid rgba(15, 23, 42, 0.12)",
    color: "#0F172A",
    height: "44px",
  };

  return (
    <div
      className="position-relative min-vh-100 d-flex align-items-center px-3 pb-5 bg-transparent"
      style={{ paddingTop: "96px", zIndex: 2 }}
    >
      <div className="container position-relative">
        <div className="row align-items-center g-4 g-lg-5">
          {/* Left Frosted Light Glass Sign-Up Card */}
          <div className="col-12 col-lg-6">
            <motion.form
              onSubmit={send}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={SPRING_SNAPPY}
              className="p-3 p-sm-4 p-md-5 shadow-lg mx-auto"
              style={{
                maxWidth: "520px",
                borderRadius: "24px",
                backgroundColor: "rgba(255, 255, 255, 0.88)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 82, 0, 0.16)",
              }}
            >
              <h2 className="fw-bold font-heading text-dark mb-1">Create account</h2>
              <p className="small text-muted mb-4">
                Already have an account?{" "}
                <Link to="/user/login" className="text-primary fw-semibold text-decoration-underline">
                  Sign in
                </Link>
              </p>

              <div className="row g-2 mb-3">
                <div className="col-12 col-sm-6">
                  <input
                    type="text"
                    className="form-control rounded-pill px-3 py-2 shadow-none"
                    placeholder="Full Name"
                    name="name"
                    value={user.name}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <input
                    type="email"
                    className={`form-control rounded-pill px-3 py-2 shadow-none ${errormsg.email ? "border-danger" : ""}`}
                    placeholder="Email address"
                    name="email"
                    value={user.email}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                  {errormsg.email && <small className="text-danger">Invalid email</small>}
                </div>
                <div className="col-12 col-sm-6">
                  <input
                    type="password"
                    className={`form-control rounded-pill px-3 py-2 shadow-none ${errormsg.password ? "border-danger" : ""}`}
                    placeholder="Password (8+ chars)"
                    name="password"
                    value={user.password}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                  {errormsg.password && (
                    <small className="text-danger d-block" style={{ fontSize: "11px" }}>
                      Min 8 chars, 1 uppercase, 1 digit, 1 symbol.
                    </small>
                  )}
                </div>
                <div className="col-12 col-sm-6">
                  <input
                    type="tel"
                    className={`form-control rounded-pill px-3 py-2 shadow-none ${errormsg.phonenumber ? "border-danger" : ""}`}
                    placeholder="Phone (10 digits)"
                    name="phonenumber"
                    value={user.phonenumber}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                  {errormsg.phonenumber && <small className="text-danger">10 digits required</small>}
                </div>
                <div className="col-12">
                  <input
                    type="text"
                    className="form-control rounded-pill px-3 py-2 shadow-none"
                    placeholder="Delivery Street Address"
                    name="address"
                    value={user.address}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                </div>
                <div className="col-6">
                  <input
                    type="text"
                    className="form-control rounded-pill px-3 py-2 shadow-none"
                    placeholder="City"
                    name="city"
                    value={user.city}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                </div>
                <div className="col-6">
                  <input
                    type="text"
                    className={`form-control rounded-pill px-3 py-2 shadow-none ${errormsg.pincode ? "border-danger" : ""}`}
                    placeholder="Pincode (6 digits)"
                    name="pincode"
                    value={user.pincode}
                    onChange={update}
                    required
                    style={lightInputStyle}
                  />
                  {errormsg.pincode && <small className="text-danger">6 digits required</small>}
                </div>
              </div>

              <LiquidButton
                type="submit"
                disabled={loading}
                hoverScale={1.02}
                className="rounded-pill py-2 w-100 shadow-sm mb-3 fw-bold"
                style={{
                  height: "46px",
                  "--liquid-button-background-color": "#FF5200",
                  "--liquid-button-color": "#0F172A",
                  color: "#FFFFFF",
                }}
              >
                {loading ? "Creating Account..." : "Continue"}
              </LiquidButton>

              <div className="d-flex align-items-center gap-3 my-3">
                <hr className="flex-grow-1 border-secondary opacity-25 m-0" />
                <span className="small text-muted">or</span>
                <hr className="flex-grow-1 border-secondary opacity-25 m-0" />
              </div>

              <OAuthButtons dark={false} />
            </motion.form>
          </div>

          {/* Right Editorial Brand Block */}
          <motion.div
            className="col-12 col-lg-6 text-center text-lg-start ps-lg-4 d-none d-lg-block"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-3 d-inline-block">
              <CraveCartLogo variant="dark" size="lg" clickable={false} />
            </div>
            <h1 className="display-5 fw-bold font-heading text-dark mb-3" style={{ letterSpacing: "-0.025em" }}>
              Your favorite meals, <br className="d-none d-md-inline" />
              <span className="text-primary">delivered in minutes.</span>
            </h1>
            <p className="lead text-muted mx-auto mx-lg-0" style={{ maxWidth: "460px" }}>
              Join CraveCart for express delivery, 50% OFF welcome coupons, and real-time GPS tracking.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
