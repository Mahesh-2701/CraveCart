import React, { useState } from "react";
import { motion } from "motion/react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { LiquidButton } from "./LiquidButton";
import { SPRING_SNAPPY } from "./MotionPrimitives";

export default function RestaurantLogin({ onSwitchToSignup }) {
  const navigate = useNavigate();

  const [login, setLogin] = useState({
    email: "paradise@cravecart.com",
    password: "RestaurantPassword@123",
  });
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    setLogin({ ...login, [event.target.name]: event.target.value });
  };

  const send = (event) => {
    event.preventDefault();
    setLoading(true);

    api
      .post("/restaurant/login", login)
      .then((res) => {
        toast.success(res.data.message || "Login successful!");
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("id", res.data.id);
        localStorage.setItem("name", res.data.name || "Kitchen");
        setTimeout(() => navigate("/restaurant/admin"), 1000);
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.response?.data?.message || "Invalid credentials");
      });
  };

  const inputStyle = {
    backgroundColor: "#F8FAFC",
    border: "1px solid rgba(15, 23, 42, 0.12)",
    color: "#0F172A",
    fontSize: "0.95rem",
  };

  return (
    <>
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
            <i className="bi bi-shop-window"></i>
          </span>
          <span className="small fw-bold text-primary text-uppercase" style={{ letterSpacing: "0.06em" }}>
            Kitchen Center
          </span>
        </div>

        <h2 className="fw-bold font-heading text-dark mb-1">Merchant Sign in</h2>
        <p className="small text-muted mb-4">
          New restaurant?{" "}
          {onSwitchToSignup ? (
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="btn btn-link p-0 text-primary fw-semibold text-decoration-underline align-baseline"
              style={{ fontSize: "inherit" }}
            >
              Register your kitchen
            </button>
          ) : (
            "Register your kitchen"
          )}
        </p>

        <div className="mb-3">
          <input
            type="email"
            className="form-control px-4 py-3 rounded-pill shadow-none"
            style={inputStyle}
            placeholder="Registered merchant email"
            onChange={update}
            name="email"
            value={login.email}
            required
          />
        </div>

        <div className="mb-4">
          <input
            type="password"
            className="form-control px-4 py-3 rounded-pill shadow-none"
            style={inputStyle}
            placeholder="Password"
            onChange={update}
            name="password"
            value={login.password}
            required
          />
        </div>

        <LiquidButton
          type="submit"
          hoverScale={1.02}
          disabled={loading}
          className="w-100 rounded-pill py-3 fw-bold shadow-sm"
          style={{
            "--liquid-button-background-color": "#FF5200",
            "--liquid-button-color": "#0F172A",
            color: "#FFFFFF",
            fontSize: "0.96rem",
          }}
        >
          {loading ? (
            <span>
              <span className="spinner-border spinner-border-sm me-2" />
              Authenticating...
            </span>
          ) : (
            "Access Kitchen Dashboard"
          )}
        </LiquidButton>
      </motion.form>
</>
  );
}
