
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const rateLimit = require("express-rate-limit");

const formatResponse = require("./responseFormatter");
const apiAuth = require("./apiAuth");

const app = express();
const prisma = new PrismaClient();

// ==========================================
// CONFIGURATION
// ==========================================

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

const MAX_PAGE_SIZE = 100;
const DEFAULT_VILLAGE_PAGE_SIZE = 50;
const DEFAULT_SEARCH_PAGE_SIZE = 20;

// ==========================================
// CORS CONFIGURATION
// ==========================================

// Local frontend origins.
// In production, configure CORS_ORIGIN in the hosting
// provider's environment variables.

const defaultOrigins = IS_PRODUCTION
  ? []
  : [
      "http://127.0.0.1:5500",
      "http://localhost:5500"
    ];

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN
      .split(",")
      .map(origin => origin.trim())
      .filter(Boolean)
  : defaultOrigins;

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header,
    // such as local command-line API testing.
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Do not expose the API to unapproved browser origins.
    return callback(null, false);
  },

  methods: [
    "GET",
    "HEAD",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "X-API-Key",
    "X-API-Secret"
  ],

  maxAge: 86400
};

// ==========================================
// RATE LIMIT
// ==========================================

const limiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  limit: 5000,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "API limit exceeded. Please try again later."
  }
});

// ==========================================
// MIDDLEWARE
// ==========================================

app.disable("x-powered-by");

app.use(cors(corsOptions));

app.use(express.json({
  limit: "1mb"
}));

// Apply rate limiting before authentication.
app.use("/v1", limiter);

// API authentication.
app.use("/v1", apiAuth);

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Validate database IDs.
function getValidId(value) {
  if (
    typeof value !== "string" ||
    value.trim() === ""
  ) {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

// Validate pagination parameters.
function getPagination(query, defaultLimit) {
  const requestedPage =
    query.page === undefined
      ? 1
      : typeof query.page === "string"
        ? Number(query.page)
        : NaN;

  const requestedLimit =
    query.limit === undefined
      ? defaultLimit
      : typeof query.limit === "string"
        ? Number(query.limit)
        : NaN;

  if (
    !Number.isSafeInteger(requestedPage) ||
    requestedPage < 1
  ) {
    return {
      error: "Page must be a positive integer"
    };
  }

  if (
    !Number.isSafeInteger(requestedLimit) ||
    requestedLimit < 1
  ) {
    return {
      error: "Limit must be a positive integer"
    };
  }

  // Maximum 100 records per request.
  const page = requestedPage;
  const limit = Math.min(requestedLimit, MAX_PAGE_SIZE);

  const skip = (page - 1) * limit;

  if (!Number.isSafeInteger(skip)) {
    return {
      error: "Page number is too large"
    };
  }

  return {
    page,
    limit,
    skip
  };
}

// Validate village search query.
function getSearchQuery(value) {
  if (typeof value !== "string") {
    return null;
  }

  const query = value.trim();

  if (query.length < 2) {
    return null;
  }

  return query;
}

// Common server error response.
function handleServerError(res, label, error, message) {
  console.error(`${label}:`, error);

  return res.status(500).json({
    success: false,
    message
  });
}

// ==========================================
// ROOT API
// ==========================================

app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ==========================================
// GET ALL STATES
// ==========================================

app.get("/v1/states", async (req, res) => {
  try {
    const states = await prisma.state.findMany({
      orderBy: {
        name: "asc"
      }
    });

    return res.json(formatResponse(states));

  } catch (err) {
    return handleServerError(
      res,
      "States error",
      err,
      "Unable to retrieve states"
    );
  }
});

// ==========================================
// GET DISTRICTS BY STATE ID
// ==========================================

app.get("/v1/states/:id/districts", async (req, res) => {
  try {
    const stateId = getValidId(req.params.id);

    if (!stateId) {
      return res.status(400).json({
        success: false,
        message: "Invalid state ID"
      });
    }

    const districts = await prisma.district.findMany({
      where: {
        stateId: stateId
      },

      orderBy: {
        name: "asc"
      }
    });

    return res.json(formatResponse(districts));

  } catch (err) {
    return handleServerError(
      res,
      "Districts error",
      err,
      "Unable to retrieve districts"
    );
  }
});

// ==========================================
// GET SUBDISTRICTS BY DISTRICT ID
// ==========================================

app.get("/v1/districts/:id/subdistricts", async (req, res) => {
  try {
    const districtId = getValidId(req.params.id);

    if (!districtId) {
      return res.status(400).json({
        success: false,
        message: "Invalid district ID"
      });
    }

    const subDistricts = await prisma.subDistrict.findMany({
      where: {
        districtId: districtId
      },

      orderBy: {
        name: "asc"
      }
    });

    return res.json(formatResponse(subDistricts));

  } catch (err) {
    return handleServerError(
      res,
      "Subdistricts error",
      err,
      "Unable to retrieve subdistricts"
    );
  }
});

// ==========================================
// GET VILLAGES BY SUBDISTRICT ID
// WITH PAGINATION
// ==========================================

app.get("/v1/subdistricts/:id/villages", async (req, res) => {
  try {
    const subDistrictId = getValidId(req.params.id);

    if (!subDistrictId) {
      return res.status(400).json({
        success: false,
        message: "Invalid subdistrict ID"
      });
    }

    const pagination = getPagination(
      req.query,
      DEFAULT_VILLAGE_PAGE_SIZE
    );

    if (pagination.error) {
      return res.status(400).json({
        success: false,
        message: pagination.error
      });
    }

    const { page, limit, skip } = pagination;

    const where = {
      subDistrictId: subDistrictId
    };

    const [villages, totalRecords] = await Promise.all([
      prisma.village.findMany({
        where: where,
        skip: skip,
        take: limit,

        orderBy: [
          {
            name: "asc"
          },
          {
            id: "asc"
          }
        ]
      }),

      prisma.village.count({
        where: where
      })
    ]);

    const totalPages = Math.ceil(totalRecords / limit);

    return res.json({
      ...formatResponse(villages),

      pagination: {
        currentPage: page,
        limit: limit,
        totalRecords: totalRecords,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    });

  } catch (err) {
    return handleServerError(
      res,
      "Paginated villages error",
      err,
      "Unable to retrieve villages"
    );
  }
});

// ==========================================
// GENERAL VILLAGE SEARCH
// EXISTING ENDPOINT PRESERVED
// ==========================================

app.get("/v1/search", async (req, res) => {
  try {
    const q = getSearchQuery(req.query.q);

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Please enter at least 2 characters"
      });
    }

    const villages = await prisma.village.findMany({
      where: {
        name: {
          contains: q
        }
      },

      take: 20,

      orderBy: {
        name: "asc"
      }
    });

    return res.json(formatResponse(villages));

  } catch (err) {
    return handleServerError(
      res,
      "General search error",
      err,
      "Unable to search villages"
    );
  }
});

// ==========================================
// VILLAGE SEARCH WITH PAGINATION
// ==========================================

app.get("/v1/villages/search", async (req, res) => {
  try {
    const q = getSearchQuery(req.query.q);

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Please enter at least 2 characters"
      });
    }

    const pagination = getPagination(
      req.query,
      DEFAULT_SEARCH_PAGE_SIZE
    );

    if (pagination.error) {
      return res.status(400).json({
        success: false,
        message: pagination.error
      });
    }

    const { page, limit, skip } = pagination;

    const where = {
      name: {
        contains: q
      }
    };

    const [villages, totalRecords] = await Promise.all([
      prisma.village.findMany({
        where: where,
        skip: skip,
        take: limit,

        orderBy: [
          {
            name: "asc"
          },
          {
            id: "asc"
          }
        ]
      }),

      prisma.village.count({
        where: where
      })
    ]);

    const totalPages = Math.ceil(totalRecords / limit);

    return res.json({
      ...formatResponse(villages),

      pagination: {
        currentPage: page,
        limit: limit,
        totalRecords: totalRecords,
        totalPages: totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    });

  } catch (err) {
    return handleServerError(
      res,
      "Paginated village search error",
      err,
      "Unable to search villages"
    );
  }
});

// ==========================================
// GET COMPLETE VILLAGE DETAILS
// ==========================================

app.get("/v1/villages/:id/details", async (req, res) => {
  try {
    const villageId = getValidId(req.params.id);

    if (!villageId) {
      return res.status(400).json({
        success: false,
        message: "Invalid village ID"
      });
    }

    const village = await prisma.village.findUnique({
      where: {
        id: villageId
      },

      include: {
        subDistrict: {
          include: {
            district: {
              include: {
                state: true
              }
            }
          }
        }
      }
    });

    if (!village) {
      return res.status(404).json({
        success: false,
        message: "Village not found"
      });
    }

    const details = {
      village: {
        id: village.id,
        name: village.name,
        code: village.code
      },

      subdistrict: {
        id: village.subDistrict.id,
        name: village.subDistrict.name,
        code: village.subDistrict.code
      },

      district: {
        id: village.subDistrict.district.id,
        name: village.subDistrict.district.name,
        code: village.subDistrict.district.code
      },

      state: {
        id: village.subDistrict.district.state.id,
        name: village.subDistrict.district.state.name,
        code: village.subDistrict.district.state.code
      }
    };

    return res.json(formatResponse(details));

  } catch (err) {
    return handleServerError(
      res,
      "Village details error",
      err,
      "Unable to retrieve village details"
    );
  }
});

// ==========================================
// API ROUTE NOT FOUND
// ==========================================

app.use("/v1", (req, res) => {
  return res.status(404).json({
    success: false,
    message: "API endpoint not found"
  });
});

// ==========================================
// GENERAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = Number.isInteger(err.status)
    ? err.status
    : 500;

  return res.status(statusCode).json({
    success: false,

    message: statusCode === 400
      ? "Invalid request"
      : "Internal server error"
  });
});

// ==========================================
// SERVER START
// ==========================================

const server = app.listen(PORT, () => {
  console.log("----------------------------------");
  console.log("India Village API Platform");
  console.log("----------------------------------");
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("API Status: Online");

  if (IS_PRODUCTION && allowedOrigins.length === 0) {
    console.warn(
      "WARNING: Set CORS_ORIGIN to your deployed frontend URL."
    );
  }

  console.log("----------------------------------");
});

server.on("error", (error) => {
  console.error("Server startup error:", error);
  process.exitCode = 1;
});

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

let isShuttingDown = false;

function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`\n${signal} received. Shutting down server...`);

  server.close(async (error) => {
    if (error) {
      console.error("Server shutdown error:", error);
    }

    try {
      await prisma.$disconnect();

      console.log("Database disconnected.");
      console.log("Server shutdown complete.");

      process.exitCode = error ? 1 : 0;

    } catch (disconnectError) {
      console.error(
        "Database disconnect error:",
        disconnectError
      );

      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// ==========================================
// HANDLE UNHANDLED ERRORS
// ==========================================

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
  shutdown("unhandledRejection");
});
