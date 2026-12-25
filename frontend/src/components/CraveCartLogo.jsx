import React from "react";
import { Link } from "react-router-dom";

export default function CraveCartLogo({
  variant = "dark", // "dark", "light", "white"
  size = "md", // "sm", "md", "lg"
  clickable = true,
  to = "/",
  className = "",
}) {
  const sizeMap = {
    sm: { icon: 28, text: "fs-5" },
    md: { icon: 36, text: "fs-4" },
    lg: { icon: 46, text: "fs-2" },
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const isLight = variant === "light" || variant === "white";

  const content = (
    <div className={`d-inline-flex align-items-center gap-2 text-decoration-none user-select-none ${className}`}>
      {/* CraveCart Brand Logo Emblem */}
      <img
        src={`${process.env.PUBLIC_URL || ""}/logo.png`}
        alt="CraveCart Logo"
        width={currentSize.icon}
        height={currentSize.icon}
        className="flex-shrink-0"
        style={{
          objectFit: "contain",
          borderRadius: "8px",
          backgroundColor: isLight ? "rgba(255, 255, 255, 0.95)" : "transparent",
          padding: isLight ? "2px" : "0",
        }}
      />

      {/* Brand Name Typography */}
      <span
        className={`fw-bold ${currentSize.text} tracking-tight ${isLight ? "text-white" : "text-dark"}`}
        style={{ letterSpacing: "-0.5px", lineHeight: 1 }}
      >
        Crave<span style={{ color: "#FF5200" }}>Cart</span>
      </span>
    </div>
  );

  if (clickable) {
    return (
      <Link to={to} className="text-decoration-none d-inline-flex">
        {content}
      </Link>
    );
  }

  return content;
}

