import mongoose from "mongoose"

mongoose.set("toJSON", { virtuals: true, versionKey: false })

// Vercel can run many requests on the same warm function, so connect once and reuse it
let connection: Promise<typeof mongoose> | null = null

export function connectToMongoDB() {
    const uri = process.env.URI
    if (!uri) throw new Error("URI ENV Variable is not added, please add")

    if (!connection) {
        console.log("Connecting to MongoDB...")
        connection = mongoose.connect(uri).catch((err) => {
            connection = null 
            throw err
        })
    }
    return connection
}
