import express from "express"
export default function handleUnknownRoute(req: express.Request, res: express.Response, next: express.NextFunction) {
    res.status(404).json({
        status: "Unknown Route"
    })
}