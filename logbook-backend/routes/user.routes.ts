import express from "express"
import { requireAdmin } from "../middleware/adminhandler.js"
import { deleteUser, findOrCreateUser, getUserById, getUsers, updateUser } from "../controllers/user.controllers.js"
import { isObjectIdOrHexString } from "mongoose"
import { ROLES } from "../objects/user.js"
import type { UpdateUserDto } from "./dto/UserDTO/UpdateUser.dto.js"

export const UserRouter = express.Router()

UserRouter.get("/", async (req, res)=> {
    res.send(await getUsers())
})

// Called by Angular right after login: returns (or creates) the signed-in user's record
UserRouter.post("/me", async (req, res) => {
    const { uid, email, name } = res.locals.firebaseUser
    if (!email) {
        return res.status(400).json({ message: "Your account has no email address" })
    }
    return res.json(await findOrCreateUser(uid, email, name))
})

UserRouter.get("/:id", async (req, res)=> {
    const id = req.params.id
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid user ID" })
    }
    const user = await getUserById(id)
    if (!user) {
        return res.status(404).json({ message: "User not found" })
    }
    return res.json(user)
})

UserRouter.patch("/:id", requireAdmin, async (req, res) => {
    const id = req.params.id as string
    const body: Partial<UpdateUserDto> = req.body
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid user ID" })
    }
    if (body?.role && !ROLES.includes(body.role)) {
        return res.status(400).json({ message: "Invalid role" })
    }
    // Stops the admin from locking themselves out
    if (res.locals.currentUser.id === id && body?.role && body.role !== "Admin") {
        return res.status(400).json({ message: "You can't remove your own Admin role" })
    }
    const user = await updateUser(id, body)
    if (!user) {
        return res.status(404).json({ message: "User not found" })
    }
    return res.json(user)
})

UserRouter.delete("/:id", requireAdmin, async (req, res)=> {
    const id = req.params.id as string
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid user ID" })
    }
    if (res.locals.currentUser.id === id) {
        return res.status(400).json({ message: "You can't delete your own account" })
    }
    const user = await deleteUser(id)
    if (!user) {
        return res.status(404).json({ message: "User not found" })
    }
    return res.json(user)
})
