
const express = require("express");

const protect = require("../middleware/authMiddleware");

// Activity controller
const {
  createActivity,
  getPublicActivities,
  getMyActivities,
  getActivityDetails,
  joinActivity,
  approveJoinRequest,
  rejectJoinRequest,
} = require("../controllers/activityController");

// Participant controller
const {
  getActivityParticipants,
  getActivityRequests,
} = require("../controllers/participantController");

// Invitation controller
const {
  sendActivityInvitation,
  getMyInvitations,
  acceptActivityInvitation,
  declineActivityInvitation,
} = require("../controllers/invitationController");

const router = express.Router();

// ==========================================
// PUBLIC ACTIVITY ROUTES
// ==========================================

// Get public activities
router.get("/", getPublicActivities);

// GET SINGLE ACTIVITY DETAILS
router.get("/:id", protect, getActivityDetails);

// ==========================================
// USER ACTIVITY ROUTES
// ==========================================

// Get activities created by logged-in user
router.get("/my", protect, getMyActivities);

// ==========================================
// PRIVATE ACTIVITY INVITATION ROUTES
// ==========================================

// Get invitations received by logged-in user
router.get("/invitations/my", protect, getMyInvitations);

// Accept an invitation
router.patch(
  "/invitations/:invitationId/accept",
  protect,
  acceptActivityInvitation
);

// Decline an invitation
router.patch(
  "/invitations/:invitationId/decline",
  protect,
  declineActivityInvitation
);

// Host sends invitation
router.post(
  "/:id/invitations",
  protect,
  sendActivityInvitation
);

// ==========================================
// PARTICIPANT ROUTES
// ==========================================

// View participants
router.get(
  "/:id/participants",
  protect,
  getActivityParticipants
);

// View pending join requests
router.get(
  "/:id/requests",
  protect,
  getActivityRequests
);

// Approve join request
router.patch(
  "/:id/requests/:userId/approve",
  protect,
  approveJoinRequest
);

// Reject join request
router.patch(
  "/:id/requests/:userId/reject",
  protect,
  rejectJoinRequest
);

// ==========================================
// JOIN AND CREATE ACTIVITY ROUTES
// ==========================================

// Join public activity
router.post("/:id/join", protect, joinActivity);

// Create activity
router.post("/", protect, createActivity);

module.exports = router;
