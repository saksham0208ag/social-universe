
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    // Person who created the activity
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Basic activity information
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    category: {
      type: String,
      required: true,
      enum: [
        "coffee",
        "food",
        "sports",
        "running",
        "walking",
        "movies",
        "travel",
        "games",
        "arts",
        "networking",
        "other",
      ],
    },

    // Public or private activity
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
      required: true,
    },

    // How people can join
    joinMode: {
      type: String,
      enum: ["open", "approval", "invite-only"],
      default: "open",
      required: true,
    },

    // Maximum participants, including the host
    // null means unlimited capacity
    capacity: {
      type: Number,
      default: null,
      min: 1,
    },

    // Activity cost
    costType: {
      type: String,
      enum: ["free", "paid"],
      default: "free",
    },

    costAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
    },

    // Activity schedule
    scheduledAt: {
      type: Date,
      required: true,
    },

    durationMinutes: {
      type: Number,
      min: 15,
      max: 1440,
      default: 60,
    },

    // Activity location
    location: {
      city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
      },

      area: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      // Exact meeting details.
      // These must only be returned to authorised users.
      meetingPoint: {
        type: String,
        trim: true,
        maxlength: 300,
        default: "",
      },

      // Useful for running, cycling and walking activities
      routeDetails: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: "",
      },
    },

    // Activity lifecycle
    status: {
      type: String,
      enum: [
        "upcoming",
        "cancelled",
        "completed",
        "expired",
      ],
      default: "upcoming",
    },
  },
  {
    timestamps: true,
  }
);

// Private activities must use invitation-only joining.
// Public activities can use open joining or host approval.
activitySchema.pre("validate", function () {
  if (this.visibility === "private") {
    this.joinMode = "invite-only";
  }

  if (
    this.visibility === "public" &&
    this.joinMode === "invite-only"
  ) {
    this.invalidate(
      "joinMode",
      "Public activities must use open or approval joining."
    );
  }

  if (this.costType === "free") {
    this.costAmount = 0;
  }

  if (
    this.costType === "paid" &&
    (!this.costAmount || this.costAmount <= 0)
  ) {
    this.invalidate(
      "costAmount",
      "Paid activities must have a cost greater than zero."
    );
  }
});

// Indexes for activity discovery and host activity management
activitySchema.index({
  visibility: 1,
  status: 1,
  scheduledAt: 1,
});

activitySchema.index({
  host: 1,
  createdAt: -1,
});

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;
