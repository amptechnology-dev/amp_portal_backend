import mongoose from "mongoose";

const EnquirySchema = new mongoose.Schema(
  {
    office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
    name: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    mobile: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: "Package", required: true, default: null },
    departDate: { type: Date },
    returnDate: { type: Date },
    person: { type: Number },
    status: { type: String, enum: ["new", "pending", "closed"], default: "new" },
    remarks: { type: String, maxLength: 250, default: "" },
    departure: { type: mongoose.Schema.Types.ObjectId, ref: "Departure" },
    special_requests: { type: String, maxLength: 500 },
    estimated_total: Number,
    offered_price: Number,
  },
  { timestamps: true }
);

export const Enquiry = mongoose.model("Enquiry", EnquirySchema);
