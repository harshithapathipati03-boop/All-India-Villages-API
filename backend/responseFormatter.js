
const { randomUUID } = require("crypto");

// ==========================================
// STANDARD API RESPONSE FORMATTER
// ==========================================

function formatResponse(data, options = {}) {

  // Calculate total records

  let count = 0;

  if (Array.isArray(data)) {

    count = data.length;

  } else if (data !== null && data !== undefined) {

    count = 1;

  }

  // Generate unique request ID

  const requestId = options.requestId || `req_${randomUUID()}`;

  // Prepare standard API response

  return {

    success: true,

    count: count,

    data: data,

    meta: {

      requestId: requestId,

      timestamp: new Date().toISOString()

    }

  };

}

// ==========================================
// EXPORT FORMATTER
// ==========================================

module.exports = formatResponse;
