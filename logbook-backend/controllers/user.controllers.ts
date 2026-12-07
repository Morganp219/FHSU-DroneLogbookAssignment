import { UserModel } from "../objects/user.js"
import { DroneModel } from "../objects/drone.js"
import type { UpdateUserDto } from "../routes/dto/UserDTO/UpdateUser.dto.js"

export async function getUsers() {
    return await UserModel.find()
}

export async function getUserById(id: string) {
    return await UserModel.findById(id)
}

// Finds the user record for a signed-in Firebase account, or creates one.
// The very first user becomes Admin so someone can manage everyone else.
export async function findOrCreateUser(firebaseUid: string, email: string, name?: string) {
    const existing = await UserModel.findOne({ email: email.toLowerCase() })
    if (existing) return existing

    const isFirstUser = (await UserModel.countDocuments()) === 0
    return UserModel.create({
        name: name || email.split("@")[0],
        email,
        firebaseUid,
        role: isFirstUser ? "Admin" : "Student",
    })
}

export async function updateUser(id: string, body: Partial<UpdateUserDto>) {
    return UserModel.findByIdAndUpdate(id, { $set: body }, {
        returnDocument: "after",
        runValidators: true,
    })
}

export async function deleteUser(id: string) {
    const user = await UserModel.findByIdAndDelete(id)
    // Their drones go back to the unassigned group
    if (user) await DroneModel.updateMany({ assignedUser: id }, { $set: { assignedUser: null } })
    return user
}
