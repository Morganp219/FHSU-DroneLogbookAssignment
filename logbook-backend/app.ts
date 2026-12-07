import express from 'express';
import "dotenv/config"
import mongoose from "mongoose"
import { connectToMongoDB } from './objects/mongo.js';
import { initFirebase } from './objects/firebase.js';
import morgan from "morgan"
import cors from "cors"
import { droneRouter } from "./routes/drone.routes.js"
import { UserRouter } from "./routes/user.routes.js"
import { flightRouter } from "./routes/flight.routes.js"
import handleError from './middleware/errorhandler.js';
import handleUnknownRoute from './middleware/unknownrouter.js';
import { requireAuth } from './middleware/authhandler.js';

const isTest = process.env.NODE_ENV === "test"
// Vercel sets VERCEL=1
const isVercel = Boolean(process.env.VERCEL)

// For Unit Testing.
if (!isTest) initFirebase()

// Export express instance for Vercel.
export const app = express()
const PORT = process.env.PORT ?? 3000



// BEFORE ROUTES MIDDLEWARE
app.use(cors({ origin: (process.env.CORS_ORIGIN ?? "http://localhost:4200").split(",").map((url) => url.trim()) }))
app.use(express.json())
if (!isTest) app.use(morgan("dev"))

// DEFAULT ROUTE
app.get('/', (request, response) => {
    response.send("Hello!")
})


app.use("/api", async (req, res, next) => {
    if (mongoose.connection.readyState !== 1) await connectToMongoDB()
    next()
})

// ROUTERS (every API route needs a signed-in Firebase user)
app.use("/api/drones", requireAuth, droneRouter)
app.use("/api/users", requireAuth, UserRouter)
app.use("/api/flights", requireAuth, flightRouter)

// AFTER ROUTES MIDDLEWARE
app.use(handleUnknownRoute)
app.use(handleError)


// For Vercel, Vercel does not allow app.listen().
export default app

// Running locally connect and listen on a port
if (!isTest && !isVercel) {
    await connectToMongoDB()
    app.listen(PORT, () => {
        console.log(`Server is Listening on ${PORT}`)
    })
}
