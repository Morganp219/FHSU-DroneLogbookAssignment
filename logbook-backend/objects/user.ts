import mongoose from "mongoose";

export const ROLES = ['Student', "Instructor", "Admin"]

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    role: { type: String, enum: ROLES, required: true, default: 'Student' },
    firebaseUid: { type: String, unique: true, sparse: true },
}, { timestamps: true})

export const UserModel = mongoose.model('User', userSchema)