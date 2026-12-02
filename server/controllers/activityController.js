
const Activity = require("../models/Activity");
const ActivityParticipant = require("../models/ActivityParticipant");
const ActivityInvite = require("../models/ActivityInvite");

// =====================================================
// CREATE ACTIVITY
// =====================================================

const createActivity = async (req, res) => {
  let createdActivity = null;

  try {
    const {
      title,
      description,
      category,
      visibility,
      joinMode,
      capacity,
      costType,
      costAmount,
      currency,
      scheduledAt,
      durationMinutes,
      location,
    } = req.body;

    if (
      !title ||
      !category ||
      !scheduledAt ||
      !location ||
      !location.city
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required activity details.",
      });
    }

    const activityVisibility = visibility || "public";
    let activityJoinMode = joinMode || "open";

    if (activityVisibility === "private") {
      activityJoinMode = "invite-only";
    }

    if (
      activityVisibility === "public" &&
      activityJoinMode === "invite-only"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Public activities must use open or approval joining.",
      });
    }

    const activityDate = new Date(scheduledAt);

    if (
      Number.isNaN(activityDate.getTime()) ||
      activityDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Activity date must be in the future.",
      });
    }

    const activityCostType = costType || "free";
    const activityCostAmount = Number(costAmount || 0);

    if (
      activityCostType === "paid" &&
      activityCostAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Paid activities must have a cost greater than zero.",
      });
    }

    if (
      activityCostType === "free" &&
      activityCostAmount !== 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Free activities cannot have a cost.",
      });
    }

    let activityCapacity = null;

    if (
      capacity !== undefined &&
      capacity !== null &&
      capacity !== ""
    ) {
      activityCapacity = Number(capacity);

      if (
        !Number.isInteger(activityCapacity) ||
        activityCapacity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Capacity must be a positive whole number.",
        });
      }
    }

    createdActivity = await Activity.create({
      host: req.userId,
      title,
      description,
      category,
      visibility: activityVisibility,
      joinMode: activityJoinMode,
      capacity: activityCapacity,
      costType: activityCostType,
      costAmount: activityCostAmount,
      currency: currency || "INR",
      scheduledAt: activityDate,
      durationMinutes: durationMinutes || 60,
      location: {
        city: location.city,
        area: location.area || "",
        meetingPoint: location.meetingPoint || "",
        routeDetails: location.routeDetails || "",
      },
    });

    await ActivityParticipant.create({
      activity: createdActivity._id,
      user: req.userId,
      role: "host",
      status: "approved",
      joinedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Activity created successfully!",
      activity: createdActivity,
    });
  } catch (error) {
    if (createdActivity) {
      await Activity.findByIdAndDelete(createdActivity._id);
    }

    console.error("Create activity error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create activity.",
    });
  }
};


// =====================================================
// UPDATE ACTIVITY — HOST ONLY
// =====================================================

const updateActivity = async (req, res) => {
  try {
    const { id } = req.params;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (activity.host.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the activity host can edit this activity.",
      });
    }

    if (
      activity.status !== "upcoming" ||
      activity.scheduledAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Only upcoming activities can be edited.",
      });
    }

    const {
      title,
      description,
      category,
      visibility,
      joinMode,
      capacity,
      costType,
      costAmount,
      currency,
      scheduledAt,
      durationMinutes,
      location,
    } = req.body;

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Title must contain 3 to 100 characters.",
        });
      }

      activity.title = title.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 1000 characters.",
        });
      }

      activity.description = description.trim();
    }

    if (category !== undefined) {
      activity.category = category;
    }

    if (visibility !== undefined) {
      activity.visibility = visibility;
    }

    if (joinMode !== undefined) {
      activity.joinMode = joinMode;
    }

    if (activity.visibility === "private") {
      activity.joinMode = "invite-only";
    }

    if (
      activity.visibility === "public" &&
      activity.joinMode === "invite-only"
    ) {
      return res.status(400).json({
        success: false,
        message: "Public activities must use open or approval joining.",
      });
    }

    if (capacity !== undefined) {
      let newCapacity = null;

      if (capacity !== null && capacity !== "") {
        newCapacity = Number(capacity);

        if (
          !Number.isInteger(newCapacity) ||
          newCapacity < 1
        ) {
          return res.status(400).json({
            success: false,
            message: "Capacity must be a positive whole number.",
          });
        }
      }

      const approvedCount =
        await ActivityParticipant.countDocuments({
          activity: id,
          status: "approved",
        });

      if (
        newCapacity !== null &&
        newCapacity < approvedCount
      ) {
        return res.status(400).json({
          success: false,
          message: `Capacity cannot be lower than the ${approvedCount} confirmed participants.`,
        });
      }

      activity.capacity = newCapacity;
    }

    if (costType !== undefined) {
      activity.costType = costType;
    }

    if (costAmount !== undefined) {
      activity.costAmount = Number(costAmount);
    }

    if (activity.costType === "free") {
      activity.costAmount = 0;
    } else if (
      activity.costType === "paid" &&
      (!Number.isFinite(activity.costAmount) ||
        activity.costAmount <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Paid activities must have a cost greater than zero.",
      });
    }

    if (currency !== undefined) {
      activity.currency = currency;
    }

    if (scheduledAt !== undefined) {
      const newDate = new Date(scheduledAt);

      if (
        Number.isNaN(newDate.getTime()) ||
        newDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Activity date must be in the future.",
        });
      }

      activity.scheduledAt = newDate;
    }

    if (durationMinutes !== undefined) {
      const duration = Number(durationMinutes);

      if (
        !Number.isInteger(duration) ||
        duration < 15 ||
        duration > 1440
      ) {
        return res.status(400).json({
          success: false,
          message: "Duration must be between 15 and 1440 minutes.",
        });
      }

      activity.durationMinutes = duration;
    }

    if (location !== undefined) {
      if (
        !location ||
        typeof location !== "object" ||
        Array.isArray(location)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid location details.",
        });
      }

      if (location.city !== undefined) {
        if (
          typeof location.city !== "string" ||
          !location.city.trim() ||
          location.city.trim().length > 100
        ) {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid city.",
          });
        }

        activity.location.city = location.city.trim();
      }

      if (location.area !== undefined) {
        activity.location.area = location.area.trim();
      }

      if (location.meetingPoint !== undefined) {
        activity.location.meetingPoint = location.meetingPoint.trim();
      }

      if (location.routeDetails !== undefined) {
        activity.location.routeDetails = location.routeDetails.trim();
      }
    }

    await activity.save();

    return res.status(200).json({
      success: true,
      message: "Activity updated successfully!",
      activity,
    });
  } catch (error) {
    console.error("Update activity error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update activity.",
    });
  }
};


// =====================================================
// GET PUBLIC ACTIVITIES
// =====================================================

const getPublicActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      visibility: "public",
      status: "upcoming",
      scheduledAt: { $gte: new Date() },
    })
      .select("-location.meetingPoint")
      .populate("host", "name username profileImage")
      .sort({ scheduledAt: 1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Get public activities error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve public activities.",
    });
  }
};


// =====================================================
// GET ACTIVITIES CREATED BY LOGGED-IN USER
// =====================================================

const getMyActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      host: req.userId,
    })
      .populate("host", "name username profileImage")
      .sort({ scheduledAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: activities.length,
      activities,
    });
  } catch (error) {
    console.error("Get my activities error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your activities.",
    });
  }
};


// =====================================================
// JOIN AN ACTIVITY
// =====================================================

const joinActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (activity.host.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You are already the host of this activity.",
      });
    }

    if (activity.visibility !== "public") {
      return res.status(403).json({
        success: false,
        message:
          "This is a private activity. An invitation is required.",
      });
    }

    if (
      activity.status !== "upcoming" ||
      activity.scheduledAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This activity is no longer accepting participants.",
      });
    }

    const existingParticipant =
      await ActivityParticipant.findOne({
        activity: id,
        user: userId,
      });

    if (
      existingParticipant &&
      ["approved", "requested"].includes(
        existingParticipant.status
      )
    ) {
      return res.status(409).json({
        success: false,
        message:
          existingParticipant.status === "approved"
            ? "You have already joined this activity."
            : "Your join request is already pending.",
      });
    }

    const approvedCount =
      await ActivityParticipant.countDocuments({
        activity: id,
        status: "approved",
      });

    if (
      activity.capacity !== null &&
      approvedCount >= activity.capacity &&
      activity.joinMode === "open"
    ) {
      return res.status(400).json({
        success: false,
        message: "Sorry, this activity is full.",
      });
    }

    const participantStatus =
      activity.joinMode === "open"
        ? "approved"
        : "requested";

    const now = new Date();

    if (existingParticipant) {
      existingParticipant.status = participantStatus;
      existingParticipant.requestedAt = now;
      existingParticipant.respondedAt =
        participantStatus === "approved" ? now : null;
      existingParticipant.joinedAt =
        participantStatus === "approved" ? now : null;
      existingParticipant.leftAt = null;

      await existingParticipant.save();
    } else {
      await ActivityParticipant.create({
        activity: id,
        user: userId,
        role: "participant",
        status: participantStatus,
        requestedAt: now,
        respondedAt:
          participantStatus === "approved" ? now : null,
        joinedAt:
          participantStatus === "approved" ? now : null,
      });
    }

    return res.status(200).json({
      success: true,
      message:
        participantStatus === "approved"
          ? "You have successfully joined the activity!"
          : "Your join request has been sent to the host.",
      participantStatus,
    });
  } catch (error) {
    console.error("Join activity error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to join this activity.",
    });
  }
};


// =====================================================
// HOST APPROVES A JOIN REQUEST
// =====================================================

const approveJoinRequest = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (activity.host.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the activity host can approve requests.",
      });
    }

    if (
      activity.status !== "upcoming" ||
      activity.scheduledAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "This activity is no longer accepting approvals.",
      });
    }

    const participant = await ActivityParticipant.findOne({
      activity: id,
      user: userId,
      role: "participant",
      status: "requested",
    });

    if (!participant) {
      return res.status(404).json({
        success: false,
        message: "Pending join request not found.",
      });
    }

    const approvedCount =
      await ActivityParticipant.countDocuments({
        activity: id,
        status: "approved",
      });

    if (
      activity.capacity !== null &&
      approvedCount >= activity.capacity
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Activity is full. The request will remain pending until a seat becomes available.",
      });
    }

    const now = new Date();

    participant.status = "approved";
    participant.respondedAt = now;
    participant.joinedAt = now;

    await participant.save();

    return res.status(200).json({
      success: true,
      message: "Join request approved successfully!",
      participantStatus: "approved",
    });
  } catch (error) {
    console.error("Approve request error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to approve join request.",
    });
  }
};


// =====================================================
// HOST REJECTS A JOIN REQUEST
// =====================================================

const rejectJoinRequest = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (activity.host.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the activity host can reject requests.",
      });
    }

    const participant = await ActivityParticipant.findOne({
      activity: id,
      user: userId,
      role: "participant",
      status: "requested",
    });

    if (!participant) {
      return res.status(404).json({
        success: false,
        message: "Pending join request not found.",
      });
    }

    participant.status = "rejected";
    participant.respondedAt = new Date();

    await participant.save();

    return res.status(200).json({
      success: true,
      message: "Join request rejected successfully!",
      participantStatus: "rejected",
    });
  } catch (error) {
    console.error("Reject request error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reject join request.",
    });
  }
};


// =====================================================
// GET ACTIVITY DETAILS — ROLE-BASED PRIVACY
// =====================================================

const getActivityDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId || null;

    const activity = await Activity.findById(id)
      .populate("host", "name username profileImage")
      .lean();

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    const isHost =
      userId &&
      activity.host._id.toString() === userId;

    let participant = null;

    if (userId && !isHost) {
      participant = await ActivityParticipant.findOne({
        activity: id,
        user: userId,
      }).lean();
    }

    const isApprovedParticipant =
      participant?.status === "approved";

    const isPendingInvitee =
      participant === null &&
      userId &&
      await ActivityInvite.exists({
        activity: id,
        invitedUser: userId,
        status: "pending",
      });

    if (
      activity.visibility === "private" &&
      !isHost &&
      !isApprovedParticipant &&
      !isPendingInvitee
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this private activity.",
      });
    }

    if (!isHost && !isApprovedParticipant) {
      delete activity.location.meetingPoint;
      delete activity.location.routeDetails;
    }

    return res.status(200).json({
      success: true,
      activity,
      access: {
        isHost: Boolean(isHost),
        isApprovedParticipant: Boolean(isApprovedParticipant),
        isPendingInvitee: Boolean(isPendingInvitee),
        canViewMeetingPoint: Boolean(
          isHost || isApprovedParticipant
        ),
      },
    });
  } catch (error) {
    console.error("Get activity details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve activity details.",
    });
  }
};


// ==========================================
// CANCEL ACTIVITY
// ==========================================

const cancelActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    if (activity.host.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the activity host can cancel this activity.",
      });
    }

    if (activity.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Only upcoming activities can be cancelled.",
      });
    }

    activity.status = "cancelled";
    await activity.save();

    await ActivityParticipant.updateMany(
      {
        activity: activity._id,
        status: { $in: ["approved", "requested"] },
      },
      {
        $set: {
          status: "cancelled",
          respondedAt: new Date(),
        },
      }
    );

    await ActivityInvite.updateMany(
      {
        activity: activity._id,
        status: "pending",
      },
      {
        $set: {
          status: "cancelled",
          respondedAt: new Date(),
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Activity cancelled successfully.",
      activity: {
        _id: activity._id,
        title: activity.title,
        status: activity.status,
      },
    });
  } catch (error) {
    console.error("Cancel activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel activity.",
    });
  }
};


// =====================================================
// COMPLETE ACTIVITY
// =====================================================

const completeActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    // Only the host can complete the activity
    if (activity.host.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "Only the activity host can complete this activity.",
      });
    }

    // Only upcoming activities can be completed
    if (activity.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Only upcoming activities can be completed.",
      });
    }

    // Calculate scheduled end time
    const scheduledEndTime = new Date(
      activity.scheduledAt.getTime() +
      activity.durationMinutes * 60 * 1000
    );

    // Prevent premature completion
    if (new Date() < scheduledEndTime) {
      return res.status(400).json({
        success: false,
        message: "This activity cannot be completed before its scheduled end time.",
        scheduledEndTime,
      });
    }

    activity.status = "completed";
    await activity.save();

    return res.status(200).json({
      success: true,
      message: "Activity marked as completed successfully.",
      activity: {
        _id: activity._id,
        title: activity.title,
        status: activity.status,
        scheduledEndTime,
      },
    });
  } catch (error) {
    console.error("Complete activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to complete activity.",
    });
  }
};


// =====================================================
// EXPORT CONTROLLER FUNCTIONS
// =====================================================

module.exports = {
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
};
