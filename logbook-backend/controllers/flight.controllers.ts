import { FlightModel } from "../objects/flight.js";
import type { UpdateFlightDto } from "../routes/dto/FlightDTO/UpdateFlightDTO.js";

export async function getFlights() {
    return await FlightModel.find()
}

export async function getFlightById(id: string) {
    return await FlightModel.findById(id)
}

export async function createFlight(date: string, droneId: string, location: string, durationMinutes: number, user: string, notes?: string) {
    return FlightModel.create({ date, droneId, location, durationMinutes, user, notes })
}

export async function updateFlight(id: string, body: Partial<UpdateFlightDto>) {
    return FlightModel.findByIdAndUpdate(id, { $set: body }, {
        returnDocument: "after",
        runValidators: true,
    })
}

export async function deleteFlight(id: string) {
    return FlightModel.findByIdAndDelete(id)
}
