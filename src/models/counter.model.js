import mongoose from "mongoose";

const counterItemSchema = new mongoose.Schema({
  icon: {
    type: String,
    default: "fas fa-users",
    match: [/^fas fa-[a-z0-9-]+$/, "Invalid icon"],
  },
  text: { type: String, required: true, trim: true, maxlength: 40 },
  value: { type: Number, required: true, min: 0 },
});

const counterSchema = new mongoose.Schema({
  office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
  counter: [counterItemSchema],
});

export const Counter = mongoose.model("Counter", counterSchema);