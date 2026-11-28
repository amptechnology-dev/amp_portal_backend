import mongoose from "mongoose";

const departureSchema = new mongoose.Schema(
  {
    office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true },
    date: { type: Date, required: true },
    departure_time: { type: String, trim: true }, // "21:45"
    report_time: { type: String, trim: true },    // "18:45"
    seats_total: { type: Number, required: true, min: 0 },
    seats_booked: { type: Number, default: 0, min: 0 },
    season: { type: String, enum: ["lean", "peak", "shoulder"], default: "shoulder" },
    price: { type: Number },                      // per person; empty hole package.price use hobe
    is_active: { type: Boolean, default: true },
    edited_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
departureSchema.index({ office: 1, date: 1 });

export const Departure = mongoose.model("Departure", departureSchema);