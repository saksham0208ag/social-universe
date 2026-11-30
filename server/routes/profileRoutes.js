
const express = require("express");
const fs = require("fs");
const path = require("path");

const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

const {
  uploadProfilePhoto,
  validateProfileImage,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

// Helper: safely delete an old profile photo
const deletePhotoFile = async (photoPath) => {
  if (!photoPath || !photoPath.startsWith("/uploads/profiles/")) {
    return;
  }

  const fileName = path.basename(photoPath);

  const fullPath = path.join(
    __dirname,
    "../uploads/profiles",
    fileName
  );

  try {
    await fs.promises.unlink(fullPath);
    console.log("Old profile photo deleted:", fileName);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Photo cleanup failed:", error.message);
    }
  }
};

// POST: Upload or replace profile photo
router.post(
  "/photo",
  protect,

  // First receive the uploaded file
  (req, res, next) => {
    uploadProfilePhoto.single("profilePhoto")(
      req,
      res,
      (error) => {
        if (error) {
          return res.status(400).json({
            success: false,
            message:
              error.code === "LIMIT_FILE_SIZE"
                ? "Image must be 2 MB or smaller."
                : error.message,
          });
        }

        next();
      }
    );
  },

  // Then verify actual file contents
  validateProfileImage,

  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a profile photo.",
        });
      }

      const user = await User.findById(req.userId);

      if (!user) {
        await fs.promises.unlink(req.file.path).catch(() => {});

        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      const oldPhoto = user.profileImage;

      user.profileImage = `/uploads/profiles/${req.file.filename}`;

      await user.save();

      // Delete previous photo after new photo is saved
      await deletePhotoFile(oldPhoto);

      return res.status(200).json({
        success: true,
        message: "Profile photo uploaded successfully!",
        profileImage: user.profileImage,
      });
    } catch (error) {
      if (req.file && req.file.path) {
        await fs.promises.unlink(req.file.path).catch(() => {});
      }

      console.error("Profile photo upload error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to upload profile photo.",
      });
    }
  }
);

// DELETE: Remove logged-in user's profile photo
router.delete("/photo", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.profileImage) {
      return res.status(200).json({
        success: true,
        message: "No profile photo to remove.",
      });
    }

    const oldPhoto = user.profileImage;

    // Remove photo reference from MongoDB
    user.profileImage = "";

    await user.save();

    // Delete local image file
    await deletePhotoFile(oldPhoto);

    return res.status(200).json({
      success: true,
      message: "Profile photo removed successfully!",
      profileImage: "",
    });
  } catch (error) {
    console.error("Remove profile photo error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to remove profile photo.",
    });
  }
});

module.exports = router;
