import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { cert, getApps, initializeApp, type ServiceAccount } from "firebase-admin/app"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The Firebase service account key comes from:
// 1. FIREBASE_SERVICE_ACCOUNT: the whole key file's JSON pasted into an env variable (used on Vercel), or
// 2. serviceaccount.json in the backend folder (handy locally; it is git-ignored)
function loadServiceAccount(): ServiceAccount {
    const fromEnv = process.env.FIREBASE_SERVICE_ACCOUNT
    if (fromEnv) return JSON.parse(fromEnv)

    const file = path.join(__dirname, "..", "serviceaccount.json")
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"))

    throw new Error("Firebase key missing: set FIREBASE_SERVICE_ACCOUNT or add serviceaccount.json")
}

export function initFirebase() {
    // Only once per running function, even if this is called again
    if (getApps().length === 0) initializeApp({ credential: cert(loadServiceAccount()) })
}
