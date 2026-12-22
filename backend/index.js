import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/db.js"
import cors from "cors"
import cookieParser from "cookie-parser"
import authRouter from "./routes/auth.route.js"
import agentRouter from "./routes/agent.route.js"

dotenv.config()

const app = express()

app.use(express.json())
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}))
app.use(cookieParser())

app.use("/api/auth",authRouter)
app.use("/api/agents",agentRouter)
const port = process.env.PORT || 5000

app.listen(port,()=>{
    connectDb()
    console.log("started")
})