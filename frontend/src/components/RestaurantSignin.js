import React, { useState } from "react";
import { motion } from "motion/react";
import api from "../config/api";
import { ToastContainer, toast } from "react-toastify";
import { LiquidButton } from "./LiquidButton";
import { SPRING_SNAPPY } from "./MotionPrimitives";

export default function RestaurantSignin({ onSuccess, onSwitchToLogin }) {
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    phonenumber: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [file, setFile] = useState(null);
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

  const fileupdate = (event) => {
    setFile(event.target.files[0]);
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
    const formdata = new FormData();
    formdata.append("image", file);
    formdata.append("name", user.name);
    formdata.append("email", user.email);
    formdata.append("password", user.password);
    formdata.append("city", user.city);
    formdata.append("pincode", user.pincode);
    formdata.append("phonenumber", user.phonenumber);
    formdata.append("address", user.address);

    api
      .post("/restaurant/signin", formdata, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => {
        setLoading(false);
        toast.success(res.data.message || "Registration successful! You can now log in.");
        if (onSuccess) onSuccess();
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.response?.data?.message || "Registration failed");
      });
  };

  const lightInputStyle = {
    backgroundColor: "#F8FAFC",
    border: "1px solid rgba(15, 23, 42, 0.12)",
    color: "#0F172A",
    fontSize: "0.9rem",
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
          maxWidth: "540px",
          borderRadius: "24px",
          backgroundColor: "rgba(255, 255, 255, 0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 82, 0, 0.16)",
        }}
      >
        <h2 className="fw-bold font-heading text-dark mb-1">Partner Onboarding</h2>
        <p className="small text-muted mb-4">
          Already registered?{" "}
          {onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="btn btn-link p-0 text-primary fw-semibold text-decoration-underline align-baseline"
              style={{ fontSize: "inherit" }}
            >
              Sign in to Kitchen
            </button>
          ) : (
            "Sign in to Kitchen"
          )}
        </p>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <input
              type="text"
              className="form-control px-4 py-2 rounded-pill shadow-none"
              style={lightInputStyle}
              placeholder="Restaurant brand name"
              name="name"
              value={user.name}
              onChange={update}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="email"
              className={`form-control px-4 py-2 rounded-pill shadow-none ${
                errormsg.email ? "border-danger" : ""
              }`}
              style={lightInputStyle}
              placeholder="Business email"
              name="email"
              value={user.email}
              onChange={update}
              required
            />
            {errormsg.email && <small className="text-danger">Invalid email format</small>}
          </div>

          <div className="col-12 col-md-6">
            <input
              type="file"
              className="form-control px-3 py-2 rounded-pill shadow-none"
              style={lightInputStyle}
              name="image"
              accept="image/*"
              onChange={fileupdate}
              required
            />
          </div>

          <div className="col-12 col-md-6">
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
            {errormsg.phonenumber && <small className="text-danger">Must be a 10-digit number</small>}
          </div>

          <div className="col-12">
            <input
              type="text"
              className="form-control px-4 py-2 rounded-pill shadow-none"
              style={lightInputStyle}
              placeholder="Complete street address & locality"
              name="address"
              value={user.address}
              onChange={update}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              className="form-control px-4 py-2 rounded-pill shadow-none"
              style={lightInputStyle}
              placeholder="City (e.g. Bangalore)"
              name="city"
              value={user.city}
              onChange={update}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              className={`form-control px-4 py-2 rounded-pill shadow-none ${
                errormsg.pincode ? "border-danger" : ""
              }`}
              style={lightInputStyle}
              placeholder="6-digit pincode"
              name="pincode"
              value={user.pincode}
              onChange={update}
              required
            />
            {errormsg.pincode && <small className="text-danger">Must be 6 digits</small>}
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
                Password must have 8+ chars, uppercase, lowercase, number, and symbol.
              </small>
            )}
          </div>

          <div className="col-12 mt-3">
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
                  Submitting Application...
                </span>
              ) : (
                "Submit Restaurant Application"
              )}
            </LiquidButton>
          </div>
        </div>
      </motion.form>
</>
  );
}
