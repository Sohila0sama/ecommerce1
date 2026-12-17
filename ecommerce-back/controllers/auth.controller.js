
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

const signToken = (id) => {
  return jwt.sign({ _id: id }, process.env.SECRET_KEY, {
    expiresIn: process.env.TOKEN_EXPIRES_IN || "1d",
  });
};

exports.register = catchAsync(async (req, res, next) => {
  const { name, phone, gender, address, email, password } = req.body;

  if (await User.findOne({ phone, isDeleted: false })) {
    return next(new AppError("Phone already in use", 400));
  }

  if (email) {
    const existingUser = await User.findOne({
      email,
      isDeleted: false,
    });

    if (existingUser) {
      return next(new AppError("Email already in use", 400));
    }
  }

  const user = await User.create({
    name,
    phone,
    gender,
    address,
    email: email || undefined,
    password,
  });

  const token = signToken(user._id);

  user.password = undefined;

  res.status(201).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return next(new AppError("Phone and password are required", 400));
  }

  const user = await User.findOne({
    phone,
    isDeleted: false,
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError("Invalid credentials", 401));
  }

  if (user.isBlocked) {
    return next(new AppError("Your account has been blocked", 403));
  }

  const token = signToken(user._id);

  user.password = undefined;

  res.json({
    status: "success",
    token,
    data: {
      user,
    },
  });
});

exports.getMe = catchAsync(async (req, res) => {
  res.json({
    status: "success",
    data: {
      user: req.user,
    },
  });
});

exports.updateMe = catchAsync(async (req, res, next) => {
  const { name, phone, gender, address, email, addresses } = req.body;

  if (phone && (await User.findOne({ phone, isDeleted: false, _id: { $ne: req.user._id } }))) {
    return next(new AppError("Phone already in use", 400));
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      name,
      phone,
      gender,
      address,
      email,
      addresses,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  res.json({
    status: "success",
    data: {
      user,
    },
  });
});

exports.changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError("Current password is incorrect", 400));
  }

  user.password = newPassword;
  user.passwordChangedAt = Date.now() - 1000;

  await user.save();

  const token = signToken(user._id);

  res.json({
    status: "success",
    token,
  });
});
