import express from "express"
import {getAuth} from "firebase-admin/auth"
export async function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction){
    const header = req.headers.authorization
    if(!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({message: "You must be signed in"})
    }
    const token = header.split(" ")[1]
     try {
        const decoded = await getAuth().verifyIdToken(token)
        res.locals.firebaseUser = decoded
        next()
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" })
    }
}