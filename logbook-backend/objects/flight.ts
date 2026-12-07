import mongoose, { Schema } from "mongoose";

const flightSchema = new mongoose.Schema({
    date: { type: String, required: true },
    droneId: { type: Schema.Types.ObjectId, ref: 'Drone', required: true },
    location: { type: String, required: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String },
}, { timestamps: true});

export const FlightModel = mongoose.model('Flight', flightSchema)