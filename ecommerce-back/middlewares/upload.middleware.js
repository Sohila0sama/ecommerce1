
const multer = require("multer");
const path = require("path");

const allowedExtensions = [".png", ".jpg", ".jpeg", ".webp"];

const allowedMimeTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (
    allowedExtensions.includes(extension) &&
    allowedMimeTypes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

  cb(
    new Error("Only PNG, JPG, JPEG and WEBP images are allowed"),
    false
  );
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },

  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}_${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, uniqueName);
  },
});

const megaByte = 1024 * 1024;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * megaByte,
  },
});

module.exports = { upload };
