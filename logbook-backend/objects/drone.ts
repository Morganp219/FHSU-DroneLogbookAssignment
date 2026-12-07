import mongoose from "mongoose"

export const STATUS = ['Available', 'In Use', 'Maintenance', 'Retired'];

const droneSchema = new mongoose.Schema({
        manufacturer: { type: String, required: true, trim: true },
        model: { type: String, required: true, trim: true },
        serialNumber: { type: String, required: true, trim: true, unique: true },
        assignedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        status: { type: String, enum: STATUS, required: true, default: 'Available' },
        notes: { type: String},
}, {timestamps: true})

export const DroneModel = mongoose.model('Drone', droneSchema)
