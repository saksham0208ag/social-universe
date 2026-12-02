
const Activity = require("../models/Activity");
const ActivityInvite = require("../models/ActivityInvite");
const ActivityParticipant = require("../models/ActivityParticipant");
const User = require("../models/User");

// =====================================================
// SEND INVITATION - HOST ONLY
// =====================================================

const sendActivityInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, message } = req.body;
    const currentUserId = req.userId;

    if (!username || !username.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide the invitee's username.",
      });
    }

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (activity.host.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: "Only the activity host can send invitations.",
      });
    }

    if (activity.visibility !== "private") {
      return res.status(400).json({
        success: false,
        message: "Invitations can only be sent for private activities.",
      });
    }

    if (
      activity.status !== "upcoming" ||
      activity.scheduledAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invitations cannot be sent for inactive activities.",
      });
    }

    const invitee = await User.findOne({
      username: username.trim().toLowerCase(),
    }).select("_id name username");

    if (!invitee) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (invitee._id.toString() === currentUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot invite yourself.",
      });
    }

    const existingInvite = await ActivityInvite.findOne({
      activity: id,
      invitedUser: invitee._id,
    });

    if (existingInvite) {
      if (existingInvite.status !== "cancelled") {
        return res.status(409).json({
          success: false,
          message: "An invitation already exists for this user.",
        });
      }

      existingInvite.status = "pending";
      existingInvite.invitedBy = currentUserId;
      existingInvite.message = message?.trim() || "";
      existingInvite.sentAt = new Date();
      existingInvite.respondedAt = null;

      await existingInvite.save();

      return res.status(200).json({
        success: true,
        message: "Invitation sent successfully.",
        invitation: existingInvite,
      });
    }

    const invitation = await ActivityInvite.create({
      activity: id,
      invitedBy: currentUserId,
      invitedUser: invitee._id,
      message: message?.trim() || "",
      status: "pending",
      sentAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Invitation sent successfully.",
      invitation: {
        id: invitation._id,
        activity: invitation.activity,
        invitedUser: invitee,
        status: invitation.status,
        message: invitation.message,
        sentAt: invitation.sentAt,
      },
    });
  } catch (error) {
    console.error("Send activity invitation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send invitation.",
    });
  }
};


// =====================================================
// GET MY PENDING INVITATIONS
// =====================================================

const getMyInvitations = async (req, res) => {
  try {
    const invitations = await ActivityInvite.find({
      invitedUser: req.userId,
      status: "pending",
    })
      .populate({
        path: "activity",
        select: "title description category scheduledAt durationMinutes costType costAmount currency location.city location.area host",
        populate: {
          path: "host",
          select: "name username profileImage",
        },
      })
      .populate(
        "invitedBy",
        "name username profileImage"
      )
      .sort({ sentAt: 1 })
      .lean();

    const validInvitations = invitations.filter(
      (invitation) => invitation.activity
    );

    return res.status(200).json({
      success: true,
      count: validInvitations.length,
      invitations: validInvitations,
    });
  } catch (error) {
    console.error("Get my invitations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve invitations.",
    });
  }
};


// =====================================================
// ACCEPT INVITATION - INVITEE ONLY
// =====================================================

const acceptActivityInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const currentUserId = req.userId;

    const invitation = await ActivityInvite.findById(invitationId);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Invitation not found.",
      });
    }

    // Only the invited user can accept
    if (invitation.invitedUser.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorised to accept this invitation.",
      });
    }

    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This invitation is no longer pending.",
      });
    }

    const activity = await Activity.findById(invitation.activity);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (
      activity.visibility !== "private" ||
      activity.joinMode !== "invite-only"
    ) {
      return res.status(400).json({
        success: false,
        message: "This is not a valid private invitation activity.",
      });
    }

    if (
      activity.status !== "upcoming" ||
      activity.scheduledAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "This activity is no longer available.",
      });
    }

    // Check current confirmed participant count
    const confirmedCount =
      await ActivityParticipant.countDocuments({
        activity: activity._id,
        status: "approved",
      });

    // Capacity includes the host
    if (
      activity.capacity !== null &&
      confirmedCount >= activity.capacity
    ) {
      return res.status(409).json({
        success: false,
        code: "ACTIVITY_FULL",
        message:
          "This activity is currently full. Your invitation remains pending. If a seat becomes available, you will be notified.",
      });
    }

    // Check whether a participant record already exists
    let participant = await ActivityParticipant.findOne({
      activity: activity._id,
      user: currentUserId,
    });

    if (participant && participant.status === "approved") {
      invitation.status = "accepted";
      invitation.respondedAt = new Date();
      await invitation.save();

      return res.status(200).json({
        success: true,
        message: "You are already a confirmed participant.",
        participantStatus: "approved",
      });
    }

    if (participant) {
      // Reuse an old participant record
      participant.role = "participant";
      participant.status = "approved";
      participant.respondedAt = new Date();
      participant.joinedAt = new Date();
      participant.leftAt = null;

      await participant.save();
    } else {
      // Create a new approved participant
      participant = await ActivityParticipant.create({
        activity: activity._id,
        user: currentUserId,
        role: "participant",
        status: "approved",
        requestedAt: new Date(),
        respondedAt: new Date(),
        joinedAt: new Date(),
      });
    }

    // Mark invitation as accepted
    invitation.status = "accepted";
    invitation.respondedAt = new Date();

    await invitation.save();

    return res.status(200).json({
      success: true,
      message: "Invitation accepted. You are now a confirmed participant!",
      participantStatus: "approved",
    });
  } catch (error) {
    console.error("Accept invitation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to accept invitation.",
    });
  }
};


// =====================================================
// DECLINE INVITATION - INVITEE ONLY
// =====================================================

const declineActivityInvitation = async (req, res) => {
  try {
    const { invitationId } = req.params;
    const currentUserId = req.userId;

    const invitation = await ActivityInvite.findById(invitationId);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Invitation not found.",
      });
    }

    // Only the invited user can decline
    if (invitation.invitedUser.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorised to decline this invitation.",
      });
    }

    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This invitation is no longer pending.",
      });
    }

    invitation.status = "declined";
    invitation.respondedAt = new Date();

    await invitation.save();

    return res.status(200).json({
      success: true,
      message: "Invitation declined successfully.",
      invitationStatus: "declined",
    });
  } catch (error) {
    console.error("Decline invitation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to decline invitation.",
    });
  }
};


// =====================================================
// EXPORT CONTROLLER FUNCTIONS
// =====================================================

module.exports = {
  sendActivityInvitation,
  getMyInvitations,
  acceptActivityInvitation,
  declineActivityInvitation,
};
