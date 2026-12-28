import { MCPAdapter } from "@langchain/mcp-adapters";
import path from "node:path";
import { fileURLToPath } from "node:url"
const __fileName=fileURLToPath(import.meta.url)
const dirName=path.dirname(__fileName)
const serverPath=path.join(dirName,"server.js")
const adapter = new MCPAdapter({
  servers: {
    Orka:{
      transport:"stdio",
      command:process.execPath,
      args:[serverPath]
    }
  },
});

export const getMcpTools=async ()=>{
    const tools=await adapter.listTools()
    console.log(tools.map((tool)=>tool.name))
    return tools
}