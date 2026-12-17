const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

exports.authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer")) {
    return res.status(401).json({
      message: "no token provided",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    const user = await User.findById(decoded._id);
    if (!user || user.isDeleted || user.isBlocked || user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        message: "session is no longer valid",
      });
    }

    req.user = user;

    next();
  } catch (err) {
    return res.status(403).json({
      message: "invalid or expired token",
    });
  }
};

// public routes: attach req.user when a valid token is sent
exports.optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      const decoded = jwt.verify(token, process.env.SECRET_KEY);
      const user = await User.findById(decoded._id);
      if (user && !user.isDeleted && !user.isBlocked && !user.changedPasswordAfter(decoded.iat)) req.user = user;
    }
  } catch (err) {
    // ignore bad token on public routes
  }
  next();
};
