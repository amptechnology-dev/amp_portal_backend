import mongoose, { Schema } from "mongoose";

const storyVideoSchema = new Schema(
  {
    office: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Office",
      required: true,
      unique: true, // ekta office e ekta story video
    },
    youtube_url: { type: String, required: true, trim: true },
    channel_url: { type: String, trim: true, default: "" },
    kicker: { type: String, trim: true, default: "Our Story" },
    title: { type: String, trim: true, default: "See our work in action" },
    text: { type: String, trim: true, default: "" },
    points: { type: [String], default: [] },
    is_active: { type: Boolean, default: true },
    edited_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const StoryVideo = mongoose.model("StoryVideo", storyVideoSchema);