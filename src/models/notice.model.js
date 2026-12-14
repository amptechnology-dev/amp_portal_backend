import mongoose from "mongoose";

const noticeSchema = new mongoose.Schema(
  {
    office: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Office",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
    },
    link: {
      type: String,
      trim: true,
    },
    start_date: {
      type: Date,
      required: true,
    },
    expiry_date: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: ["notice", "notification", "announcement", "tender", "news"],
      default: "notice",
    },
    edited_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

noticeSchema.index({ office: 1, type: 1, start_date: -1 });

export const Notice = mongoose.model("Notice", noticeSchema);
