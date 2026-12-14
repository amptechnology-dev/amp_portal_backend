import mongoose from "mongoose";

const text = (maxLength) => ({ type: String, trim: true, maxLength, required: true });

const schema = new mongoose.Schema(
  {
    office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
    name: text(100),
    desc: text(300),
    who: text(100),
    icon: { type: String, default: "fas fa-hand-holding-usd" },
    image: { type: String, required: true },
    status: { type: String, enum: ["Open", "Closed"], default: "Open" },
  },
  { timestamps: true }
);

schema.index({ office: 1, name: 1 }, { unique: true });

export const Scheme = mongoose.model("Scheme", schema);