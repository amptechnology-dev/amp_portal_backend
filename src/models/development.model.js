import mongoose from "mongoose";

const office = { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true };

const developmentSchema = new mongoose.Schema(
  {
    office,
    name: { type: String, required: true, trim: true, maxLength: 150 },
    place: { type: String, trim: true, maxLength: 150 },
    icon: { type: String, default: "fas fa-road" },
    image: { type: String, required: true },
    cost: { type: Number, required: true, min: 0 },
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

const planSchema = new mongoose.Schema(
  {
    office: { ...office, unique: true },
    year: { type: String, required: true, trim: true },
    note: { type: String, trim: true, maxLength: 300 },
    sectors: [{ label: { type: String, required: true, trim: true }, amount: { type: Number, required: true, min: 0 } }],
  },
  { timestamps: true }
);

export const Development = mongoose.model("Development", developmentSchema);
export const DevelopmentPlan = mongoose.model("DevelopmentPlan", planSchema);