
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createActivity,
  getPublicActivities,
  getMyActivities,
  joinActivity,
} = require("../controllers/activityController");

const router = express.Router();

// Get public activities - no login required
router.get("/", getPublicActivities);

// Get activities created by the logged-in user
router.get("/my", protect, getMyActivities);

// Join a public activity - login required
router.post("/:id/join", protect, joinActivity);

// Create a new activity - login required
router.post("/", protect, createActivity);

module.exports = router;
