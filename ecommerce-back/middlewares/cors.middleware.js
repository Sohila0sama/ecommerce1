const cors = require("cors");

const allowedOrigins = process.env.ALLOWED_ORIGINS.split(",");

const corsOptions = {
  origin: function (origin, cb) {
    if (!origin) return cb(null, true);

    if (allowedOrigins.includes(origin)) return cb(null, true);

    return cb(new Error("cors policy: origin not allowed"), false);
  },
  credentials: true,
  methods: ["*"],
  allowedHeaders: ["content-type", "authorization", "x-session-id"],
};

module.exports = cors(corsOptions);
