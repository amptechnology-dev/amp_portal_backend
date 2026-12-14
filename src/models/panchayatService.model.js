import mongoose from "mongoose";

const text = (maxLength) => ({ type: String, trim: true, maxLength });

const schema = new mongoose.Schema(
  {
    office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
    title: { ...text(100), required: true },
    desc: { ...text(300), required: true },
    icon: { type: String, default: "fas fa-landmark" },
    image: { type: String, required: true },
    timing: text(100),
    phone: text(30),
    tag: text(20),
  },
  { timestamps: true }
);

schema.index({ office: 1, title: 1 }, { unique: true });

export const PanchayatService = mongoose.model("PanchayatService", schema);