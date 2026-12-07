# Drone Logbook
The Drone Flight Logbook is a tool that FHNW can use for tracking the internal fleet of drones
and record flight activity, log completed flights, and view basic statistics. The application will
provide a place for students and instructors to record the data instead of manual methods such
as spreadsheets or documents. Individual users will be able to sign in with Google and their
records would be to them and the school.

[![Unit Tests](https://github.com/Morganp219/FHSU-DroneLogbookAssignment/actions/workflows/unittest.yml/badge.svg)](https://github.com/Morganp219/FHSU-DroneLogbookAssignment/actions/workflows/unittest.yml)

Built with Angular + Tailwind CSS + Angular Material (frontend), Node.js + Typescript + Express 5 (Backend), MongoDB + Mongoose (database), and Firebase Authentication.

| | URL |
|---|---|
| Live app | https://logbook-frontend-five.vercel.app |
| API | https://logbook-backend-phi.vercel.app |

## Features
- Authentication with Google Sign in and Email / Password
- Three different roles throughout, Student, Instructor, and Admin
- Dashboard with statistics over the assigned drones, recent flights and general usage
- Drone Inventory with searchable details
- Flight Logbook and ability to view each log based on drone and user
- User Management
- Drones cannot be deleted with recorded flight instead it categorizes with Retired.

## Project structure

FHSU-Logbook-Assignment/
├── logbook-backend/         --  Express API
│   ├── app.ts                
│   ├── routes/              
│   ├── controllers/         
│   ├── objects/              
│   ├── middleware/          
│   └── tests/                
└── logbook-frontend/        -- Angular app
    └── src/app/
        ├── pages/            
        ├── components/       
        ├── services/         
        ├── auth.guard.ts    
        └── auth.interceptor.ts 


---

## Requirements

- Node.js
- MongoDB database
- A Firebase project with Authentication turned on 
    - Google and Email/Password sign-in must be enabled

---


## Setup
### 1. Backend (Express API)
```bash
cd logbook-backend
npm install
```

### 2. Copy .env.sample -> .env
Fill out the URI with the mongo connection url and the port for the server

### 3. Add the Firebase service account key

1. In the Firebase console, open Project settings -> Service accounts -> Generate new private key.
2. Save the downloaded file in logbook-backend/ as serviceaccount.json.

Start the API:
```bash
npm run dev     # restarts automatically when files change
# or
npm start       # runs once, used in production
```

The API runs at http://localhost:4050. -> / GET RESP "Hello"
The base path for all routes is under /api

### 2. Frontend (Angular)

cd logbook-frontend
npm install
npm start


Open http://localhost:4200. By default it runs in development environment which calls the [4050] port

## Environment variables (backend)

| Variable | Required | Description |
|---|---|---|
| `URI` | Yes | MongoDB connection string |
| `PORT` | No | Port for running locally (defaults to `3000`). Not used on Vercel |
| `CORS_ORIGIN` | No | Frontend URL allowed to call the API (defaults to `http://localhost:4200`). Separate several URLs with commas |
| `FIREBASE_SERVICE_ACCOUNT` | On Vercel | The full contents of the Firebase service account JSON file. Locally you can use `serviceaccount.json` instead |


## Running the tests
Throughout the Backend and Angular Project, each of the APIs have unit tests put into place

### Backend (vitest)
Number of Tests: 22
Uses Supertest and a test mongodb server (package: mongodb-memory-server). This allows all routes to be tested automatically.
```bash
cd logbook-backend
npm test
```

### Frontend (Angular Builtin-Vitest)
Number of Tests: 25
This tests allows the covering of testing bodys, methods, reloads, api errors, and network failures. 

```bash
cd logbook-frontend
npx ng test --watch=false
```