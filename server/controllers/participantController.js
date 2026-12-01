
const Activity = require("../models/Activity");
const ActivityParticipant = require("../models/ActivityParticipant");

// =====================================================
// GET ACTIVITY PARTICIPANTS
// =====================================================

const getActivityParticipants = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.userId;

    // Find the activity
    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    // Check whether the current user is the host
    const isHost =
      activity.host.toString() === currentUserId;

    // Find current user's participant record
    const currentParticipant =
      await ActivityParticipant.findOne({
        activity: id,
        user: currentUserId,
        status: "approved",
      });

    const isApprovedParticipant = Boolean(currentParticipant);

    // Only the host or approved participants can view
    // the participant list
    if (!isHost && !isApprovedParticipant) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorised to view this participant list.",
      });
    }

    // Hosts can see all participant records.
    // Approved participants can only see approved people.
    const participantFilter = {
      activity: id,
    };

    if (!isHost) {
      participantFilter.status = "approved";
    }

    const participants = await ActivityParticipant.find(
      participantFilter
    )
      .populate(
        "user",
        "name username profileImage"
      )
      .sort({ requestedAt: 1 })
      .lean();

    // Calculate confirmed participant count
    const approvedCount =
      await ActivityParticipant.countDocuments({
        activity: id,
        status: "approved",
      });

    // Calculate pending request count
    const pendingCount =
      await ActivityParticipant.countDocuments({
        activity: id,
        status: "requested",
      });

    return res.status(200).json({
      success: true,
      activity: {
        id: activity._id,
        title: activity.title,
        capacity: activity.capacity,
        confirmedCount: approvedCount,
        pendingCount: isHost ? pendingCount : undefined,
      },
      count: participants.length,
      participants,
    });
  } catch (error) {
    console.error(
      "Get activity participants error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve participants.",
    });
  }
};


// =====================================================
// GET PENDING JOIN REQUESTS - HOST ONLY
// =====================================================

const getActivityRequests = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.userId;

    // Find the activity
    const activity = await Activity.findById(id);

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    // Only the activity host can view join requests
    if (activity.host.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message:
          "Only the activity host can view join requests.",
      });
    }

    // Retrieve pending requests
    const requests = await ActivityParticipant.find({
      activity: id,
      role: "participant",
      status: "requested",
    })
      .populate(
        "user",
        "name username profileImage"
      )
      .sort({ requestedAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error(
      "Get activity requests error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve join requests.",
    });
  }
};


// =====================================================
// EXPORT CONTROLLER FUNCTIONS
// =====================================================

module.exports = {
  getActivityParticipants,
  getActivityRequests,
};
