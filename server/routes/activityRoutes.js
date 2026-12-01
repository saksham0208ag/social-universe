
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createActivity,
  getPublicActivities,
  getMyActivities,
  joinActivity,
  approveJoinRequest,
  rejectJoinRequest,
} = require("../controllers/activityController");

const {
  getActivityParticipants,
  getActivityRequests,
} = require("../controllers/participantController");

const router = express.Router();

// Get public activities - no login required
router.get("/", getPublicActivities);

// Get activities created by the logged-in user
router.get("/my", protect, getMyActivities);

// Get participants of an activity - authorised users only
router.get("/:id/participants", protect, getActivityParticipants);

// Get pending join requests - host only
router.get("/:id/requests", protect, getActivityRequests);

// Approve a participant's request - host only
router.patch(
  "/:id/requests/:userId/approve",
  protect,
  approveJoinRequest
);

// Reject a participant's request - host only
router.patch(
  "/:id/requests/:userId/reject",
  protect,
  rejectJoinRequest
);

// Join a public activity - login required
router.post("/:id/join", protect, joinActivity);

// Create a new activity - login required
router.post("/", protect, createActivity);

module.exports = router;
