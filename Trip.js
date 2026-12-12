import mongoose from "mongoose";

const tripSchema = new mongoose.Schema({
  creator: { type: String, required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  via: [{ type: String }],
  date: { type: String, required: true },
  time: { type: String, required: true },
  vehicle: { type: String, enum: ["Bike", "Car"], required: true },
  seats: { type: Number, default: 1 },
  fare: { type: Number, default: 0 },
  status: { type: String, default: "Open" },
  requests: [{ user: String, status: { type: String, default: "Pending" } }]
}, { timestamps: true });

export default mongoose.model("Trip", tripSchema);