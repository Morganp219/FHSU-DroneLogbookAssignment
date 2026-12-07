import express from "express"
import { UserModel } from "../objects/user.js"

// Must run after requireAuth: only lets users whose record has the Admin role through
export async function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
    const email: string | undefined = res.locals.firebaseUser?.email
    const user = email ? await UserModel.findOne({ email: email.toLowerCase() }) : null
    if (!user || user.role !== "Admin") {
        return res.status(403).json({ message: "Only admins can do that" })
    }
    res.locals.currentUser = user
    next()
}
