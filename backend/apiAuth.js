
const crypto = require("crypto");

// ==========================================
// API AUTHENTICATION CONFIGURATION
// ==========================================

const IS_PRODUCTION = process.env.NODE_ENV === "production";

// Development credentials preserve compatibility
// with your existing local frontend.
const DEVELOPMENT_API_KEY = "test_api_key_123";
const DEVELOPMENT_API_SECRET = "test_secret_123";

// Production must use environment variables.
if (
  IS_PRODUCTION &&
  (!process.env.API_KEY || !process.env.API_SECRET)
) {
  throw new Error(
    "Production security configuration missing. Set API_KEY and API_SECRET environment variables."
  );
}

const VALID_API_KEY =
  process.env.API_KEY || DEVELOPMENT_API_KEY;

const VALID_API_SECRET =
  process.env.API_SECRET || DEVELOPMENT_API_SECRET;

// ==========================================
// SAFE STRING COMPARISON
// ==========================================

function safeCompare(value1, value2) {
  if (
    typeof value1 !== "string" ||
    typeof value2 !== "string"
  ) {
    return false;
  }

  const buffer1 = Buffer.from(value1);
  const buffer2 = Buffer.from(value2);

  if (buffer1.length !== buffer2.length) {
    return false;
  }

  return crypto.timingSafeEqual(buffer1, buffer2);
}

// ==========================================
// API AUTHENTICATION MIDDLEWARE
// ==========================================

function apiAuth(req, res, next) {
  try {
    // Allow CORS preflight requests.
    if (req.method === "OPTIONS") {
      return next();
    }

    // Get credentials from request headers.
    const apiKey = req.headers["x-api-key"];
    const apiSecret = req.headers["x-api-secret"];

    // ======================================
    // VALIDATE API KEY
    // ======================================

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: "API Key is required"
      });
    }

    if (!safeCompare(apiKey, VALID_API_KEY)) {
      return res.status(403).json({
        success: false,
        message: "Invalid API Key"
      });
    }

    // ======================================
    // VALIDATE API SECRET FOR WRITE REQUESTS
    // ======================================

    const readOnlyMethods = ["GET", "HEAD"];

    if (!readOnlyMethods.includes(req.method)) {
      if (!apiSecret) {
        return res.status(401).json({
          success: false,
          message: "API Secret is required"
        });
      }

      if (!safeCompare(apiSecret, VALID_API_SECRET)) {
        return res.status(403).json({
          success: false,
          message: "Invalid API Secret"
        });
      }
    }

    // ======================================
    // AUTHENTICATION SUCCESSFUL
    // ======================================

    return next();

  } catch (error) {
    console.error("API Authentication Error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed"
    });
  }
}

// ==========================================
// EXPORT MIDDLEWARE
// ==========================================

module.exports = apiAuth;
