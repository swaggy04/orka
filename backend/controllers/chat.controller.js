import { HumanMessage } from "@langchain/core/messages";
import Agent from "../models/agent.model.js";
import chatGraph from "../utils/chatGraph.js";
import { createAgentGraph } from "../utils/AgentGraph.js";
export const chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: " message required" });
    }

    const threadId = String(req.user._id).toString();
    const data = await chatGraph.invoke(
      {
        messages: [new HumanMessage(message)],
      },
      {
        configurable: { thread_id: threadId },
      },
    );
    const lastMessage = data.messages[data.messages.length - 1].content;
    return res.status(200).json({ aiResponse: lastMessage });
  } catch (error) {
    return res.status(200).json({ message: `chat controller error ${error}` });
  }
};
export const Agentchat = async (req, res) => {
  try {
    const { message, agent } = req.body;
    if (!message) {
      return res.status(400).json({ message: " message required" });
    }

    
    const existingAgent = await Agent.findOne({ _id: agent, userId: req.user._id });
    if (!existingAgent) {
      return res.status(400).json({ message: "agent not found " });
    }
    const threadId = `${String(req.user._id).toString()}:${existingAgent?._id}`
    const graph = await createAgentGraph(existingAgent, req.user._id);
    const result = await graph.invoke(
      {
        messages: [new HumanMessage(message)],
      },
      {
        configurable: { thread_id: threadId },
      },
    );

    const lastMessage = result.messages[result.messages.length - 1].content;
    return res.status(200).json({ aiResponse: lastMessage });
  } catch (error) {
    return res.status(200).json({ message: `chat controller error ${error}` });
  }
};
