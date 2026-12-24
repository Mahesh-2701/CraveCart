import React from "react";
import { Link } from "react-router-dom";
import CraveCartLogo from "./CraveCartLogo";

const Footer = ({ transparent = true }) => {
  const isTransparent = transparent;

  const headingClass = isTransparent ? "text-dark fw-bold font-heading mb-3" : "text-white fw-bold font-heading mb-3";
  const linkClass = isTransparent
    ? "text-decoration-none text-secondary"
    : "text-decoration-none text-light opacity-75";

  return (
    <footer
      style={{
        backgroundColor: isTransparent ? "transparent" : "#0B1120",
        color: isTransparent ? "#475569" : "#94A3B8",
        borderTop: isTransparent ? "1px solid rgba(15, 23, 42, 0.1)" : "1px solid #1E293B",
      }}
      className="mt-5 pt-5 pb-5 pb-lg-4 position-relative z-1"
    >
      <div className="container py-4 pb-5 pb-lg-4">
        <div className="row gy-4 gx-lg-5">
          {/* Brand & mission */}
          <div className="col-12 col-lg-4">
            <div className="mb-3">
              <CraveCartLogo variant={isTransparent ? "dark" : "white"} size="md" />
            </div>
            <p className="small pe-lg-4 mb-0" style={{ lineHeight: 1.7 }}>
              CraveCart delivers culinary excellence directly to your door. Discover
              top-rated local kitchens, track every stage of your order in real-time,
              and indulge in seamless food discovery.
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-6 col-sm-6 col-lg-2">
            <h6 className={headingClass}>Explore</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/" className={linkClass}>
                  Home Discovery
                </Link>
              </li>
              <li>
                <Link to="/foods" className={linkClass}>
                  Trending Dishes
                </Link>
              </li>
              <li>
                <Link to="/restaurants" className={linkClass}>
                  Top Restaurants
                </Link>
              </li>
              <li>
                <Link to="/user/orders" className={linkClass}>
                  Live Tracking
                </Link>
              </li>
            </ul>
          </div>

          {/* Partner with us */}
          <div className="col-6 col-sm-6 col-lg-3">
            <h6 className={headingClass}>Partnerships</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <Link to="/restaurant/view" className={linkClass}>
                  Merchant Partner Portal
                </Link>
              </li>
              <li>
                <Link to="/delivery" className={linkClass}>
                  Delivery Fleet Hub
                </Link>
              </li>
              <li>
                <Link to="/admin" className={linkClass}>
                  Operations Command
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Trust & Safety */}
          <div className="col-12 col-sm-12 col-lg-3">
            <h6 className={headingClass}>Trust & Support</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-3">
              <li>
                <span className={linkClass}>24/7 AI &amp; Support Helpdesk</span>
              </li>
              <li>
                <span className={linkClass}>Instant Razorpay &amp; UPI</span>
              </li>
              <li>
                <span className={linkClass}>Live Telemetry Routing</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: isTransparent ? "rgba(15, 23, 42, 0.1)" : "#1E293B" }} />

        {/* Bottom bar */}
        <div className={`d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 small ${isTransparent ? "text-dark" : "text-white"}`}>
          <div className="opacity-75">
            © {new Date().getFullYear()} CraveCart Technologies, Inc. All rights reserved.
          </div>

          <div className="d-flex align-items-center gap-3">
            <span className="text-muted">Stay Connected:</span>
            <span className="badge bg-secondary p-2 rounded-circle">
              <i className="bi bi-instagram fs-6"></i>
            </span>
            <span className="badge bg-secondary p-2 rounded-circle">
              <i className="bi bi-twitter-x fs-6"></i>
            </span>
            <span className="badge bg-secondary p-2 rounded-circle">
              <i className="bi bi-linkedin fs-6"></i>
            </span>
            <span className="badge bg-secondary p-2 rounded-circle">
              <i className="bi bi-github fs-6"></i>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
