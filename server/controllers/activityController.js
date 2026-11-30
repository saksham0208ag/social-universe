
const Activity = require("../models/Activity");
const ActivityParticipant = require("../models/ActivityParticipant");

// CREATE ACTIVITY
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

// GET PUBLIC ACTIVITIES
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


// GET ACTIVITIES CREATED BY THE LOGGED-IN USER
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


// JOIN AN ACTIVITY
const joinActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // Find the activity
    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    // Host cannot join their own activity
    if (activity.host.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You are already the host of this activity.",
      });
    }

    // Only public activities can be joined through this API
    if (activity.visibility !== "public") {
      return res.status(403).json({
        success: false,
        message: "This is a private activity. An invitation is required.",
      });
    }

    // Check activity status and schedule
    if (
      activity.status !== "upcoming" ||
      activity.scheduledAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "This activity is no longer accepting participants.",
      });
    }

    // Check whether the user already has a participant record
    const existingParticipant = await ActivityParticipant.findOne({
      activity: id,
      user: userId,
    });

    if (
      existingParticipant &&
      ["approved", "requested"].includes(existingParticipant.status)
    ) {
      return res.status(409).json({
        success: false,
        message:
          existingParticipant.status === "approved"
            ? "You have already joined this activity."
            : "Your join request is already pending.",
      });
    }

    // Count the host and all approved participants
    const approvedCount = await ActivityParticipant.countDocuments({
      activity: id,
      status: "approved",
    });

    // Check capacity, including the host
    if (
      activity.capacity !== null &&
      approvedCount >= activity.capacity
    ) {
      return res.status(400).json({
        success: false,
        message: "Sorry, this activity is full.",
      });
    }

    // Decide whether direct joining or host approval is required
    const participantStatus =
      activity.joinMode === "open" ? "approved" : "requested";

    const now = new Date();

    if (existingParticipant) {
      // Reuse an old rejected/left record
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

module.exports = {
  createActivity,
  getPublicActivities,
  getMyActivities,
  joinActivity,
};
