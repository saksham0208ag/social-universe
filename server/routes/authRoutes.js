
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

// POST: Register a new user
router.post("/register", async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    const cleanName = name.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 60 characters.",
      });
    }

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message: "Username must be 3–20 characters and contain only letters, numbers or underscores.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: cleanEmail },
        { username: cleanUsername },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "Social Universe account created successfully!",
      user: {
        id: newUser._id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating your account.",
    });
  }
});

// POST: Login an existing user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: cleanEmail }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while logging in.",
    });
  }
});

// GET: Get currently logged-in user's profile
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile retrieved successfully!",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        bio: user.bio,
        profileImage: user.profileImage,
        interests: user.interests,
        city: user.city,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Profile retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving your profile.",
    });
  }
});

// PUT: Update currently logged-in user's Social Passport
router.put("/me", protect, async (req, res) => {
  try {
    const { name, bio, city, interests } = req.body;

    // Only allow the four profile fields to be updated
    const allowedFields = ["name", "bio", "city", "interests"];

    const receivedFields = Object.keys(req.body);

    if (
      receivedFields.length === 0 ||
      receivedFields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid Social Passport fields.",
      });
    }

    const updates = {};

    // Validate and update name
    if (name !== undefined) {
      if (typeof name !== "string") {
        return res.status(400).json({
          success: false,
          message: "Name must be text.",
        });
      }

      const cleanName = name.trim();

      if (cleanName.length < 2 || cleanName.length > 60) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 60 characters.",
        });
      }

      updates.name = cleanName;
    }

    // Validate and update bio
    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 250) {
        return res.status(400).json({
          success: false,
          message: "Bio must be text and cannot exceed 250 characters.",
        });
      }

      updates.bio = bio.trim();
    }

    // Validate and update city
    if (city !== undefined) {
      if (typeof city !== "string" || city.trim().length > 60) {
        return res.status(400).json({
          success: false,
          message: "City must be text and cannot exceed 60 characters.",
        });
      }

      updates.city = city.trim();
    }

    // Validate and update interests
    if (interests !== undefined) {
      if (
        !Array.isArray(interests) ||
        interests.length > 20 ||
        !interests.every(
          (interest) =>
            typeof interest === "string" &&
            interest.trim().length >= 1 &&
            interest.trim().length <= 30
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Interests must be an array of up to 20 text items, each between 1 and 30 characters.",
        });
      }

      // Remove duplicate interests
      updates.interests = [
        ...new Set(
          interests.map((interest) => interest.trim())
        ),
      ];
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Social Passport updated successfully!",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        username: updatedUser.username,
        bio: updatedUser.bio,
        profileImage: updatedUser.profileImage,
        interests: updatedUser.interests,
        city: updatedUser.city,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating your Social Passport.",
    });
  }
});

module.exports = router;
