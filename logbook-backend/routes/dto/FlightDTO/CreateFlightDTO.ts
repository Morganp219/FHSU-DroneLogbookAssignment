export interface CreateFlightDto {
    date: string
    droneId: string
    location: string
    durationMinutes: number
    user: string
    notes?: string
}
