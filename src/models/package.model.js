import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    office: { type: mongoose.Schema.Types.ObjectId, ref: "Office", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    price: { type: Number, required: true },
    place: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    duration: { type: String, required: true },
    persons: { type: Number, required: true },
    discount: { type: Number },
    left: { type: Number },
    is_active: { type: Boolean, default: true },
    edited_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    region: { type: String, enum: ["south-india", "north-india", "east-india", "west-india", "international"] }, // hero tabs
    country: { type: String, trim: true },
    rating: { type: Number, min: 0, max: 5 },
    reviews_count: { type: Number, default: 0 },
    highlights: { type: [String], default: undefined }, // card bullets (Return flights, Private villa...)
    inclusions: { type: [String], default: undefined }, // Included
    exclusions: { type: [String], default: undefined }, // Not included
    itinerary: {
      type: [{ _id: false, day: Number, text: String }],
      default: undefined,
    },
    stops: {
      // map markers + chips
      type: [{ _id: false, name: String, days: String, lat: Number, lng: Number }],
      default: undefined,
    },
    addons: {
      // amount negative = saving
      type: [{ _id: false, name: String, amount: Number }],
      default: undefined,
    },
    cancellation_policy: {
      type: [{ _id: false, label: String, days: String, percent: Number }],
      default: undefined,
    },
    good_to_know: {
      type: [{ _id: false, title: String, text: String }],
      default: undefined,
    },
    departure_airport: String,
    report_before_hours: Number,
    negotiation: {
      // "Make us an offer"
      enabled: { type: Boolean, default: false },
      floor_percent: { type: Number, min: 0, max: 100 }, // lowest acceptable % of list price
    },
    activities: {
      type: [{ _id: false, title: String, text: String }],
      default: undefined,
    },
    hotels: {
      type: [
        {
          _id: false,
          name: String,
          stars: { type: Number, min: 1, max: 5 },
          per_night: Number,
          perks: [String],
          blurb: String,
          map_url: String,
        },
      ],
      default: undefined,
    },
    gallery: { type: [String], default: undefined },
  },
  { timestamps: true }
);

export const Package = mongoose.model("Package", packageSchema);
