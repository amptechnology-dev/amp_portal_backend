import mongoose from "mongoose";

const office = { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true };
const num = { type: Number, default: 0, min: 0 };

const areaSchema = new mongoose.Schema({
  office: { ...office, unique: true },
  population: { male: num, female: num, sc: num, st: num, households: num, literacy: String },
  healthStats: [{ label: { type: String, required: true }, value: String }],
  groups: [{
    section: { type: String, enum: ["health", "institution"], required: true },
    label: { type: String, required: true },
    icon: String,
    count: num,
  }],
});

const placeSchema = new mongoose.Schema({
  office,
  section: { type: String, enum: ["school", "health", "institution"], required: true },
  group: { type: String, required: true }, // school type ba category id
  name: { type: String, required: true, trim: true },
  location: String,
  hours: String,
  phone: String,
  map: { type: String, match: /^(https?:\/\/.*)?$/i },
  image: String,
  students: num,
  teachers: num,
}, { timestamps: true });

export const Area = mongoose.model("Area", areaSchema);
export const AreaPlace = mongoose.model("AreaPlace", placeSchema);