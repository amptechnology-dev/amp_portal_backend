import mongoose, { Schema } from "mongoose";

const founderSchema = new Schema(
  {
    office: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Office",
      required: true,
      unique: true, // ekta office e ekta founder
    },
    name: { type: String, required: true, trim: true },
    designation: { type: String, trim: true, default: "Founder" },
    image: { type: String },
    quote: { type: String, required: true, trim: true },
    paragraphs: { type: [String], default: [] },
    accordions: {
      type: [
        {
          title: { type: String, required: true, trim: true },
          text: { type: String, default: "" },
        },
      ],
      default: [],
    },
    is_active: { type: Boolean, default: true },
    edited_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const Founder = mongoose.model("Founder", founderSchema);