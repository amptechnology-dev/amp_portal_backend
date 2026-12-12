import mongoose from "mongoose";

const ministerSchema = new mongoose.Schema(
  {
    office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, trim: true, maxlength: 120, default: "" },
    image: { type: String, required: true },
    facts: [
      {
        _id: false,
        label: { type: String, trim: true, maxlength: 40 },
        value: { type: String, trim: true, maxlength: 250 },
      },
    ],
    order: { type: Number, default: 1, min: 1 },
    is_active: { type: Boolean, default: true },
    edited_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

ministerSchema.index({ office: 1, order: 1 });

export const Minister = mongoose.model("Minister", ministerSchema);