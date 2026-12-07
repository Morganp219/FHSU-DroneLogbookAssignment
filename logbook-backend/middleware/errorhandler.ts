import { fileURLToPath } from "url";
import path from "path";
import fs from "fs"
import express from "express";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const logsDirectory = path.join(__dirname, "../", "logs");
const pathToFile = path.join(logsDirectory, "error.txt")

// Allows Typescript to use Error
interface HttpError extends Error {
    status?: number;
    statusCode?: number;
    code?: number;
}


export default function handleError(err: HttpError, req: express.Request, res: express.Response, next: express.NextFunction) {
    let statusCode = err.status || err.statusCode || 500;
    let message = err.message

    //MongoDB throws error code 11000 for Duplicate Values
    if (err.code === 11000) {
        statusCode = 409
        message = "That value is already in use"
    }

    let log = `${new Date().toLocaleString(`en-US`)} >> ${req.originalUrl} >> ${err.stack || err.message}\n`
    console.error(log)

    // Vercel does not allow writing files, only run on test device.
    if (!process.env.VERCEL) {
        fs.mkdirSync(logsDirectory, { recursive: true });
        fs.appendFileSync(pathToFile, log)
    }

    res.status(statusCode).json({
        message
    });
}
