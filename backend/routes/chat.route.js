import express from "express"

import protect from "../middleware/protect.js"
import { Agentchat, chat } from "../controllers/chat.controller.js"

const chatRouter=express.Router()

chatRouter.post("/",protect,chat)
chatRouter.post("/agent",protect,Agentchat)

export default chatRouter