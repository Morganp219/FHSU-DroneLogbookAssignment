import express from "express"
import { createFlight, deleteFlight, getFlightById, getFlights, updateFlight } from "../controllers/flight.controllers.js"
import { isObjectIdOrHexString } from "mongoose"
import type { CreateFlightDto } from "./dto/FlightDTO/CreateFlightDTO.js"
import type { UpdateFlightDto } from "./dto/FlightDTO/UpdateFlightDTO.js"

export const flightRouter = express.Router()

flightRouter.get("/", async (req, res)=> {
    res.send(await getFlights())
})

flightRouter.get("/:id", async (req, res)=> {
    const id = req.params.id
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid flight ID" })
    }
    const flight = await getFlightById(id)
    if (!flight) {
        return res.status(404).json({ message: "Flight not found" })
    }
    return res.json(flight)
})

flightRouter.post("/", async (req, res)=> {
    const body: CreateFlightDto | undefined = req.body
    if (!body) {
        return res.status(400).json({ message: "A JSON object is required" })
    }
    const { date, droneId, location, durationMinutes, user, notes } = body
    if (!date || !droneId || !location || durationMinutes === undefined || !user) {
        return res.status(400).json({ message: "Date, drone ID, location, duration, and user are required" })
    }
    if (!isObjectIdOrHexString(droneId) || !isObjectIdOrHexString(user)) {
        return res.status(400).json({ message: "Invalid drone or user ID" })
    }
    if (typeof durationMinutes !== "number" || durationMinutes < 1) {
        return res.status(400).json({ message: "Duration must be a number of at least 1 minute" })
    }
    return res.status(201).json(await createFlight(date, droneId, location, durationMinutes, user, notes))
})

flightRouter.patch("/:id", async (req, res) => {
    const id = req.params.id as string
    const body: Partial<UpdateFlightDto> = req.body
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid flight ID" })
    }
    if ((body?.droneId && !isObjectIdOrHexString(body.droneId)) || (body?.user && !isObjectIdOrHexString(body.user))) {
        return res.status(400).json({ message: "Invalid drone or user ID" })
    }
    const flight = await updateFlight(id, body)
    if (!flight) {
        return res.status(404).json({ message: "Flight not found" })
    }
    return res.json(flight)
})

flightRouter.delete("/:id", async (req, res)=> {
    const id = req.params.id as string
    if (!isObjectIdOrHexString(id)) {
        return res.status(400).json({ message: "Invalid flight ID" })
    }
    const flight = await deleteFlight(id)
    if (!flight) {
        return res.status(404).json({ message: "Flight not found" })
    }
    return res.json(flight)
})
