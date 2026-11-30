
const mongoose = require("mongoose");

const activityParticipantSchema = new mongoose.Schema(
  {
    // Which activity does this record belong to?
    activity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: true,
      index: true,
    },

    // Which user is associated with the activity?
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Is this person the host or a participant?
    role: {
      type: String,
      enum: ["host", "participant"],
      default: "participant",
    },

    // Current participation status
    status: {
      type: String,
      enum: [
        "requested",
        "approved",
        "rejected",
        "cancelled",
        "left",
      ],
      default: "requested",
    },

    // When the user requested to join
    requestedAt: {
      type: Date,
      default: Date.now,
    },

    // When the host responded
    respondedAt: {
      type: Date,
      default: null,
    },

    // When participation was confirmed
    joinedAt: {
      type: Date,
      default: null,
    },

    // When the user left the activity
    leftAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// A user can have only one participation record
// for a particular activity.
activityParticipantSchema.index(
  {
    activity: 1,
    user: 1,
  },
  {
    unique: true,
  }
);

// Helps find participants by activity and status.
activityParticipantSchema.index({
  activity: 1,
  status: 1,
});

const ActivityParticipant = mongoose.model(
  "ActivityParticipant",
  activityParticipantSchema
);

module.exports = ActivityParticipant;
