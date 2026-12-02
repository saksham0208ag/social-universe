
const express = require("express");

const protect = require("../middleware/authMiddleware");

// Activity controller
const {
  createActivity,
  getPublicActivities,
  getMyActivities,
  getActivityDetails,
  updateActivity,
  cancelActivity,
  completeActivity,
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

// Public activities
router.get("/", getPublicActivities);

// Static user routes
router.get("/my", protect, getMyActivities);
router.get("/invitations/my", protect, getMyInvitations);

router.patch(
  "/invitations/:invitationId/accept",
  protect,
  acceptActivityInvitation
);

router.patch(
  "/invitations/:invitationId/decline",
  protect,
  declineActivityInvitation
);

// Single activity routes
router.get("/:id", protect, getActivityDetails);
router.put("/:id", protect, updateActivity);
router.patch("/:id/cancel", protect, cancelActivity);
router.patch("/:id/complete", protect, completeActivity);
router.post("/:id/join", protect, joinActivity);

router.post(
  "/:id/invitations",
  protect,
  sendActivityInvitation
);

router.get(
  "/:id/participants",
  protect,
  getActivityParticipants
);

router.get(
  "/:id/requests",
  protect,
  getActivityRequests
);

router.patch(
  "/:id/requests/:userId/approve",
  protect,
  approveJoinRequest
);

router.patch(
  "/:id/requests/:userId/reject",
  protect,
  rejectJoinRequest
);

// Create activity
router.post("/", protect, createActivity);

module.exports = router;
