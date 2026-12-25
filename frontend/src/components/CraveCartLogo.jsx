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
    sm: "clamp(24px, 3.5vw, 30px)",
    md: "clamp(28px, 4.2vw, 38px)",
    lg: "clamp(36px, 5.5vw, 48px)",
  };

  const logoHeight = sizeMap[size] || sizeMap.md;
  const isLight = variant === "light" || variant === "white";

  const content = (
    <div
      className={`d-inline-flex align-items-center text-decoration-none user-select-none ${className}`}
      style={{
        backgroundColor: isLight ? "rgba(255, 255, 255, 0.96)" : "transparent",
        padding: isLight ? "5px 12px" : "0",
        borderRadius: isLight ? "12px" : "0",
        boxShadow: isLight ? "0 2px 10px rgba(0, 0, 0, 0.12)" : "none",
        maxWidth: "100%",
      }}
    >
      <img
        src={`${process.env.PUBLIC_URL || ""}/logo-full.png`}
        alt="CraveCart"
        className="d-block flex-shrink-0"
        style={{
          height: logoHeight,
          width: "auto",
          maxWidth: "100%",
          objectFit: "contain",
        }}
      />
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

