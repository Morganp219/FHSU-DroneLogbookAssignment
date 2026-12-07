import express from "express"
import { requireAdmin } from "../middleware/adminhandler.js"
import { countFlightsForDrone, createDrone, deleteDrone, getDroneById, getDrones, updateDrone } from "../controllers/drone.controllers.js"
import { isObjectIdOrHexString } from "mongoose"
import { STATUS } from "../objects/drone.js"
import type { CreateDroneDto } from "./dto/DroneDTO/CreateDroneDTO.js"
import type { UpdateDroneDto } from "./dto/DroneDTO/UpdateDroneDTO.js"


export const droneRouter = express.Router()

droneRouter.get("/", async (req, res)=> {
    res.send(await getDrones())
})

droneRouter.get("/:id", async (req, res)=> {
    const id = req.params.id
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid drone ID" })
    }
    const drone = await getDroneById(id)
    if (!drone) {
        return res.status(404).json({ message: "Drone not found" })
    }
    return res.json(drone)
})

droneRouter.post("/", requireAdmin, async (req, res)=> {
    const body: CreateDroneDto | undefined = req.body
    if (!body) {
        return res.status(400).json({ message: "A JSON object is required" })
    }
    const { manufacturer, model, serialNumber, assignedUser, status, notes } = body
    if (!manufacturer || !model || !serialNumber) {
        return res.status(400).json({ message: "Manufacturer, model, and serial number are required" })
    }
    if (status && !STATUS.includes(status)) {
        return res.status(400).json({ message: "Invalid status" })
    }
    return res.status(201).json(await createDrone(manufacturer, model, serialNumber, assignedUser, status, notes))
})
droneRouter.patch("/:id", requireAdmin, async (req, res) => {
    const id = req.params.id as string
    const body: Partial<UpdateDroneDto> = req.body
    if(!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid drone ID" })
    }
    if (body?.status && !STATUS.includes(body.status)) {
        return res.status(400).json({ message: "Invalid status" })
    }
    const drone = await updateDrone(id, body)
    if (!drone) {
        return res.status(404).json({ message: "Drone not found" })
    }
    return res.json(drone)
})

droneRouter.delete("/:id", requireAdmin, async (req, res)=> {
    const id = req.params.id as string
    if(!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid drone ID" })
    }
    // Keep the flight log intact: a drone with flight history should be marked Retired instead
    const flightCount = await countFlightsForDrone(id)
    if (flightCount > 0) {
        return res.status(409).json({
            message: `This drone has ${flightCount} recorded ${flightCount === 1 ? "flight" : "flights"}. Set its status to Retired instead of deleting it.`
        })
    }
    const drone = await deleteDrone(id)
    if (!drone) {
        return res.status(404).json({ message: "Drone not found" })
    }
    return res.json(drone)
})