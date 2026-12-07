import { DroneModel } from "../objects/drone.js";
import { FlightModel } from "../objects/flight.js";
import type { UpdateDroneDto } from "../routes/dto/DroneDTO/UpdateDroneDTO.js";

export async function getDrones() {
    return await DroneModel.find()
}

export async function getDroneById(id: string) {
    return await DroneModel.findById(id)
}

export async function createDrone(manufacturer: string, model: string, serialNumber: string, assignedUser?: string | null, status?: string, notes?: string) {
    return DroneModel.create({ manufacturer, model, serialNumber, assignedUser, status, notes })
}

export async function updateDrone(id: string, body: Partial<UpdateDroneDto>) {
    return DroneModel.findByIdAndUpdate(id, { $set: body }, {
        returnDocument: "after",
        runValidators: true,
    })
}

export async function countFlightsForDrone(id: string) {
    return FlightModel.countDocuments({ droneId: id })
}

export async function deleteDrone(id: string) {
    return DroneModel.findByIdAndDelete(id)
}
