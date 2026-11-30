
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs").promises;

// Where uploaded profile photos will be stored
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads/profiles"));
  },

  filename: (req, file, cb) => {
    const uniqueName =
      crypto.randomBytes(16).toString("hex");

    cb(null, uniqueName);
  },
});

// Basic MIME type check before saving
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error("Only JPEG, PNG and WebP images are allowed.")
    );
  }
};

// Configure Multer
const uploadProfilePhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
});

// Verify the actual file contents
const validateProfileImage = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    // Dynamically load the ES module
    const { fileTypeFromFile } = await import("file-type");

    const detectedType = await fileTypeFromFile(req.file.path);

    const allowedTypes = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    if (
      !detectedType ||
      !Object.prototype.hasOwnProperty.call(
        allowedTypes,
        detectedType.mime
      )
    ) {
      throw new Error(
        "The uploaded file is not a supported image."
      );
    }

    // Give the file an extension based on its actual content
    const extension = allowedTypes[detectedType.mime];

    const newFileName =
      `${req.file.filename}.${extension}`;

    const newFilePath = path.join(
      path.dirname(req.file.path),
      newFileName
    );

    await fs.rename(req.file.path, newFilePath);

    req.file.filename = newFileName;
    req.file.path = newFilePath;
    req.file.mimetype = detectedType.mime;

    next();
  } catch (error) {
    await fs.unlink(req.file.path).catch(() => {});

    console.error("Image validation failed:", error.message);

    return res.status(400).json({
      success: false,
      message:
        error.message || "Unable to validate uploaded image.",
    });
  }
};

module.exports = {
  uploadProfilePhoto,
  validateProfileImage,
};
