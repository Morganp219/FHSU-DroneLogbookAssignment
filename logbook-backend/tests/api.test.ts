import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import request from "supertest"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"
import "../objects/mongo.js" // turns on "id" in JSON responses, like the real server
import { app } from "../app.js"
import { DroneModel } from "../objects/drone.js"
import { FlightModel } from "../objects/flight.js"
import { UserModel } from "../objects/user.js"

// Fake Firebase: these tokens stand in for signed-in accounts, anything else is rejected
const accounts: Record<string, { uid: string; email: string; name: string }> = {
    "admin-token": { uid: "admin-uid", email: "admin@test.com", name: "Test Admin" },
    "student-token": { uid: "student-uid", email: "student@test.com", name: "Test Student" },
    "newbie-token": { uid: "newbie-uid", email: "newbie@test.com", name: "New Person" },
}
vi.mock("firebase-admin/auth", () => ({
    getAuth: () => ({
        verifyIdToken: async (token: string) => {
            if (!accounts[token]) throw new Error("bad token")
            return accounts[token]
        },
    }),
}))

const asAdmin = { Authorization: "Bearer admin-token" }
const asStudent = { Authorization: "Bearer student-token" }

let mongo: MongoMemoryServer
let admin: InstanceType<typeof UserModel>
let student: InstanceType<typeof UserModel>

beforeAll(async () => {
    // A throwaway in-memory MongoDB, so tests never touch the real database
    mongo = await MongoMemoryServer.create()
    await mongoose.connect(mongo.getUri())
    await Promise.all([DroneModel.init(), UserModel.init(), FlightModel.init()]) // build unique indexes
})

afterAll(async () => {
    await mongoose.disconnect()
    await mongo.stop()
})

beforeEach(async () => {
    await Promise.all([DroneModel.deleteMany(), FlightModel.deleteMany(), UserModel.deleteMany()])
    admin = await UserModel.create({ name: "Test Admin", email: "admin@test.com", role: "Admin" })
    student = await UserModel.create({ name: "Test Student", email: "student@test.com", role: "Student" })
})

const validDrone = { manufacturer: "DJI", model: "Air 2S", serialNumber: "SN-001", status: "Available" }

async function createDrone(extra: object = {}) {
    return DroneModel.create({ ...validDrone, ...extra })
}

describe("authentication", () => {
    it("rejects requests with no token (401)", async () => {
        const res = await request(app).get("/api/drones")
        expect(res.status).toBe(401)
        expect(res.body.message).toBe("You must be signed in")
    })

    it("rejects an invalid token (401)", async () => {
        const res = await request(app).get("/api/drones").set({ Authorization: "Bearer forged" })
        expect(res.status).toBe(401)
        expect(res.body.message).toBe("Invalid or expired token")
    })

    it("returns 404 JSON for an unknown route", async () => {
        const res = await request(app).get("/api/nothing-here")
        expect(res.status).toBe(404)
    })
})

describe("drones", () => {
    it("lets an admin create a drone (201) and saves it in MongoDB", async () => {
        const res = await request(app).post("/api/drones").set(asAdmin).send(validDrone)

        expect(res.status).toBe(201)
        expect(res.body).toMatchObject(validDrone)
        expect(res.body.id).toBeDefined()
        expect(await DroneModel.countDocuments()).toBe(1)
    })

    it("rejects a drone with missing required fields (400)", async () => {
        const res = await request(app).post("/api/drones").set(asAdmin).send({ manufacturer: "DJI" })

        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/required/)
        expect(await DroneModel.countDocuments()).toBe(0)
    })

    it("rejects an invalid status (400)", async () => {
        const res = await request(app).post("/api/drones").set(asAdmin).send({ ...validDrone, status: "Flying" })
        expect(res.status).toBe(400)
    })

    it("rejects a duplicate serial number (409)", async () => {
        await createDrone()
        const res = await request(app).post("/api/drones").set(asAdmin).send(validDrone)

        expect(res.status).toBe(409)
        expect(res.body.message).toMatch(/already in use/)
    })

    it("does not let a student create a drone (403)", async () => {
        const res = await request(app).post("/api/drones").set(asStudent).send(validDrone)

        expect(res.status).toBe(403)
        expect(await DroneModel.countDocuments()).toBe(0)
    })

    it("lets any signed-in user list drones", async () => {
        await createDrone()
        const res = await request(app).get("/api/drones").set(asStudent)

        expect(res.status).toBe(200)
        expect(res.body).toHaveLength(1)
    })

    it("returns 404 for a drone that does not exist", async () => {
        const res = await request(app).get(`/api/drones/${new mongoose.Types.ObjectId()}`).set(asAdmin)

        expect(res.status).toBe(404)
        expect(res.body.message).toBe("Drone not found")
    })

    it("returns 400 for a malformed drone id", async () => {
        const res = await request(app).get("/api/drones/not-an-id").set(asAdmin)
        expect(res.status).toBe(400)
    })

    it("updates a drone (PATCH) and returns the new version", async () => {
        const drone = await createDrone()
        const res = await request(app).patch(`/api/drones/${drone.id}`).set(asAdmin).send({ status: "Maintenance" })

        expect(res.status).toBe(200)
        expect(res.body.status).toBe("Maintenance")
        expect((await DroneModel.findById(drone.id))?.status).toBe("Maintenance")
    })

    it("returns 404 when updating a drone that does not exist", async () => {
        const res = await request(app)
            .patch(`/api/drones/${new mongoose.Types.ObjectId()}`)
            .set(asAdmin)
            .send({ notes: "hi" })
        expect(res.status).toBe(404)
    })

    it("deletes a drone with no flights", async () => {
        const drone = await createDrone()
        const res = await request(app).delete(`/api/drones/${drone.id}`).set(asAdmin)

        expect(res.status).toBe(200)
        expect(await DroneModel.countDocuments()).toBe(0)
    })

    it("refuses to delete a drone that has flight history (409)", async () => {
        const drone = await createDrone()
        await FlightModel.create({ date: "2026-12-05", droneId: drone.id, location: "Field", durationMinutes: 20, user: student.id })

        const res = await request(app).delete(`/api/drones/${drone.id}`).set(asAdmin)

        expect(res.status).toBe(409)
        expect(res.body.message).toMatch(/Retired/)
        expect(await DroneModel.countDocuments()).toBe(1)
    })
})

describe("flights", () => {
    it("lets a signed-in student log a flight (201)", async () => {
        const drone = await createDrone({ assignedUser: student.id })
        const flight = { date: "2026-12-05", droneId: drone.id, location: "Field A", durationMinutes: 30, user: student.id }

        const res = await request(app).post("/api/flights").set(asStudent).send(flight)

        expect(res.status).toBe(201)
        expect(res.body).toMatchObject({ location: "Field A", durationMinutes: 30 })
        expect(await FlightModel.countDocuments()).toBe(1)
    })

    it("rejects a flight shorter than 1 minute (400)", async () => {
        const drone = await createDrone()
        const res = await request(app)
            .post("/api/flights")
            .set(asStudent)
            .send({ date: "2026-12-05", droneId: drone.id, location: "Field A", durationMinutes: 0, user: student.id })

        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/at least 1 minute/)
    })

    it("returns 404 when deleting a flight that does not exist", async () => {
        const res = await request(app).delete(`/api/flights/${new mongoose.Types.ObjectId()}`).set(asStudent)
        expect(res.status).toBe(404)
    })
})

describe("users", () => {
    it("creates a Student record the first time someone signs in", async () => {
        const res = await request(app).post("/api/users/me").set({ Authorization: "Bearer newbie-token" })

        expect(res.status).toBe(200)
        expect(res.body).toMatchObject({ email: "newbie@test.com", role: "Student" })
    })

    it("does not let an admin remove their own Admin role (400)", async () => {
        const res = await request(app).patch(`/api/users/${admin.id}`).set(asAdmin).send({ role: "Student" })

        expect(res.status).toBe(400)
        expect((await UserModel.findById(admin.id))?.role).toBe("Admin")
    })

    it("does not let a student change user roles (403)", async () => {
        const res = await request(app).patch(`/api/users/${student.id}`).set(asStudent).send({ role: "Admin" })

        expect(res.status).toBe(403)
        expect((await UserModel.findById(student.id))?.role).toBe("Student")
    })

    it("unassigns a deleted user's drones", async () => {
        const drone = await createDrone({ assignedUser: student.id })

        const res = await request(app).delete(`/api/users/${student.id}`).set(asAdmin)

        expect(res.status).toBe(200)
        expect((await DroneModel.findById(drone.id))?.assignedUser).toBeNull()
    })
})
