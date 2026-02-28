const mongoose = require("mongoose");

// Define Milestone/Module Schema
const milestoneSchema = new mongoose.Schema({
  name: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
});

const faqSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  answer: { type: String, required: true, trim: true },
});

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    coverImage: { type: String },
    demoVideo: { type: String },

    status: {
      type: String,
      enum: [
        "planning",
        "active",
        "on-hold",
        "in-review",
        "completed",
        "cancelled",
      ],
      default: "planning",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    // --- NEW: Milestones/Modules ---
    milestones: [milestoneSchema],

    clients: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    startDate: { type: Date },
    endDate: { type: Date },

    budget: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },

    tags: [String],
    faqs: [faqSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// --- NEW: Virtual for Progress Calculation ---
projectSchema.virtual("progress").get(function () {
  if (!this.milestones || this.milestones.length === 0) {
    return 0;
  }
  const completedCount = this.milestones.filter((m) => m.isCompleted).length;
  // Calculates percentage: (completed / total) * 100
  return Math.round((completedCount / this.milestones.length) * 100);
});

module.exports = mongoose.model("Project", projectSchema);
