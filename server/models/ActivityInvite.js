
const mongoose = require("mongoose");

const activityInviteSchema = new mongoose.Schema(
  {
    // Activity for which the invitation is sent
    activity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: true,
      index: true,
    },

    // User who sent the invitation
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // User who receives the invitation
    invitedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Invitation status
    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
      ],
      default: "pending",
    },

    // Optional message from the host
    message: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    // Invitation response timestamps
    sentAt: {
      type: Date,
      default: Date.now,
    },

    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate invitation records
// for the same activity and invited user.
activityInviteSchema.index(
  {
    activity: 1,
    invitedUser: 1,
  },
  {
    unique: true,
  }
);

// Find invitations received by a user.
activityInviteSchema.index({
  invitedUser: 1,
  status: 1,
  sentAt: -1,
});

// Find invitations sent for an activity.
activityInviteSchema.index({
  activity: 1,
  status: 1,
});

const ActivityInvite = mongoose.model(
  "ActivityInvite",
  activityInviteSchema
);

module.exports = ActivityInvite;
