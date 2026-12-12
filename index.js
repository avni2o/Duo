import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

let trips = [
  { id: "t1", creator: "Aarav", from: "Mau", to: "Varanasi", via: ["Ghazipur"], date: "2026-12-20", time: "09:00", vehicle: "Car", seats: 3, fare: 500, status: "Open", requests: [] },
  { id: "t2", creator: "Priya", from: "Ghazipur", to: "Varanasi", via: [], date: "2026-12-20", time: "10:00", vehicle: "Bike", seats: 1, fare: 180, status: "Open", requests: [] },
  { id: "t3", creator: "Rohan", from: "Mau", to: "Ghazipur", via: [], date: "2026-12-21", time: "08:30", vehicle: "Bike", seats: 1, fare: 120, status: "Open", requests: [] }
];
let transactions = [
  { id: "x1", user: "You", title: "Demo wallet bonus", amount: 500, type: "credit", date: new Date().toISOString() }
];
let disputes = [];

app.get("/api/health", (_req, res) => res.json({ status: "ok", mode: "educational-demo" }));
app.get("/api/trips", (req, res) => {
  const { from = "", to = "", vehicle = "All" } = req.query;
  const f = from.toLowerCase(), t = to.toLowerCase();
  const result = trips.filter(trip => {
    const route = [trip.from, ...(trip.via || []), trip.to].map(x => x.toLowerCase());
    const routeMatch = (!f || route.some(x => x.includes(f))) && (!t || route.some(x => x.includes(t)));
    return routeMatch && (vehicle === "All" || trip.vehicle === vehicle) && trip.status !== "Cancelled";
  }).map(trip => ({
    ...trip,
    matchType: f && t && trip.from.toLowerCase().includes(f) && trip.to.toLowerCase().includes(t)
      ? "Same route" : "Possible partial route"
  }));
  res.json(result);
});
app.post("/api/trips", (req, res) => {
  const { creator, from, to, date, time, vehicle, seats, fare, via = [] } = req.body;
  if (!creator || !from || !to || !date || !time || !vehicle) return res.status(400).json({ message: "Please fill all required trip details." });
  const trip = { id: "t" + Date.now(), creator, from, to, via: Array.isArray(via) ? via : String(via).split(",").map(s => s.trim()).filter(Boolean), date, time, vehicle, seats: Number(seats) || 1, fare: Number(fare) || 0, status: "Open", requests: [] };
  trips.unshift(trip);
  res.status(201).json(trip);
});
app.post("/api/trips/:id/join", (req, res) => {
  const trip = trips.find(t => t.id === req.params.id);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  const user = req.body.user || "Demo Passenger";
  if (trip.creator === user) return res.status(400).json({ message: "You cannot join your own trip." });
  if (trip.requests.some(r => r.user === user)) return res.status(400).json({ message: "Request already sent." });
  trip.requests.push({ user, status: "Pending" });
  res.json({ message: "Join request sent.", trip });
});
app.patch("/api/trips/:id/requests/:user", (req, res) => {
  const trip = trips.find(t => t.id === req.params.id);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  const request = trip.requests.find(r => r.user === decodeURIComponent(req.params.user));
  if (!request) return res.status(404).json({ message: "Request not found." });
  request.status = req.body.status === "Accepted" ? "Accepted" : "Rejected";
  res.json(trip);
});
app.patch("/api/trips/:id/complete", (req, res) => {
  const trip = trips.find(t => t.id === req.params.id);
  if (!trip) return res.status(404).json({ message: "Trip not found." });
  trip.status = "Completed – Demo";
  res.json(trip);
});
app.get("/api/wallet", (_req, res) => res.json({ balance: 500, transactions }));
app.post("/api/wallet/topup", (req, res) => {
  const amount = Math.max(0, Number(req.body.amount) || 0);
  if (!amount || amount > 5000) return res.status(400).json({ message: "Enter a demo amount between ₹1 and ₹5,000." });
  transactions.unshift({ id: "x" + Date.now(), user: "You", title: "Demo top-up", amount, type: "credit", date: new Date().toISOString() });
  res.json({ message: "Demo balance updated.", balance: 500 + transactions.filter(x => x.type === "credit").reduce((a, x) => a + x.amount, 0) - 500, transactions });
});
app.post("/api/disputes", (req, res) => {
  const item = { id: "d" + Date.now(), tripId: req.body.tripId || "Demo trip", reason: req.body.reason || "Other", details: req.body.details || "", status: "Under demo review", createdAt: new Date().toISOString() };
  disputes.unshift(item); res.status(201).json(item);
});
app.get("/api/disputes", (_req, res) => res.json(disputes));

const port = process.env.PORT || 5000;
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB connected (demo API currently uses in-memory data)."))
    .catch(err => console.error("MongoDB connection failed:", err.message));
}
app.listen(port, () => console.log(`DUO API running on port ${port}`));