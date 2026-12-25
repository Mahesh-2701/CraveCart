require("dotenv").config();
const jwt = require("jsonwebtoken");

const isProd = process.env.NODE_ENV === "production";
const PRIMARY_SECRET = process.env.JWT_SECRET || process.env.SECRET_TOKEN || (isProd ? "" : "cravecart_dev_fallback_secret");
const LEGACY_SECRETS = isProd ? [] : ["asdfghjkl", "mahiraji", "rajimahi", "mahesh"];

if (isProd && !PRIMARY_SECRET) {
  console.error("CRITICAL: JWT_SECRET must be set in production environment.");
}

function signToken(payload, options = { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }) {
  if (!PRIMARY_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return jwt.sign(payload, PRIMARY_SECRET, options);
}

function verifyToken(token) {
  if (!PRIMARY_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }
  // Try primary secret first
  try {
    return jwt.verify(token, PRIMARY_SECRET);
  } catch (primaryErr) {
    // Attempt fallback verification against legacy secrets only in non-production environments
    for (const secret of LEGACY_SECRETS) {
      if (secret === PRIMARY_SECRET) continue;
      try {
        return jwt.verify(token, secret);
      } catch (err) {
        // Continue trying
      }
    }
    throw primaryErr;
  }
}

module.exports = {
  PRIMARY_SECRET,
  signToken,
  verifyToken,
};
