export interface UpdateDroneDto {
    manufacturer?: string
    model?: string
    serialNumber?: string
    assignedUser?: string | null
    status?: string
    notes?: string
}