import path from "node:path";
import { fileURLToPath } from "node:url";
import axios from 'axios'
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

// import { loadMcpTools } from "@langchain/mcp-adapters";

// import { ChatOllama } from "@langchain/ollama";
// import { createReactAgent } from "@langchain/langgraph/prebuilt";

const __dirname = path.dirname(fileURLToPath(import.meta.url));


  // ---------------------------------
  // 1. MCP server location
  // ---------------------------------

  const serverPath = path.resolve(__dirname, "./mcp.server");

  // ---------------------------------
  // 2. Transport
  // ---------------------------------

  const transport = new StdioClientTransport({
    command: "node",
    args: [serverPath],
  });

  // ---------------------------------
  // 3. MCP Client
  // ---------------------------------

  const mcpClient = new Client({
    name: "langchain-math-client",
    version: "1.0.0",
  });

  await mcpClient.connect(transport)

 

 async function test(userPrompt){


  //  const mcpClient = await createMcpClient();

    // 1. Fetch available tools dynamically from MCP server
    const { tools: mcpTools } = await mcpClient.listTools();


  try {
    



    // 2. Format MCP tools into Ollama tool schema
    const formattedTools = mcpTools.map((tool) => ({
      type: "function",
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema
      }
    }));

    const messages = [
      {
        role: "user",
        content: userPrompt
      }
    ];




    let res=await axios.post("http://localhost:11434/api/chat" , 
      {model:'qwen2.5:1.5b',      messages: messages,  tools: formattedTools , stream:false  })

     let assistantMessage =res.data.message
     console.log(assistantMessage.tool_calls[0].id) //this work file 
   console.log(assistantMessage.tool_calls[0].function.index)
   messages.push(assistantMessage)

// Check ai Agint :::::::::::::::::::::


if (assistantMessage.tool_calls?.length > 0) {

    for (const toolcall of assistantMessage.tool_calls) {

        const toolname = toolcall.function.name;

        let toolArgs = toolcall.function.arguments;

        if (typeof toolArgs === "string") {
            toolArgs = JSON.parse(toolArgs);
        }

        // console.log(
        //     `\n[Agent] Executing tool: "${toolname}" with args:`,
        //     toolArgs
        // );

        const result = await mcpClient.callTool({
            name: toolname,
            arguments: toolArgs
        });

        console.log("\n[MCP Result]");
        console.log(result.content);

        let toolcontect=result.content
        ?.filter(e=>e.type === 'text')
        .map(e=>e.text)
        .join("\n") || "No output returned.";
        console.log(toolcontect)

        
        messages.push({
         role: "tool",
          name: toolname,
          content: toolcontect
        })

          // 5. Final synthesis call
              const finalResponse = await axios.post("http://localhost:11434/api/chat" , {
                model: "qwen2.5:1.5b",
                messages: messages,
                stream: false
              });
        
     let final=finalResponse.data.message.content
        console.log(final)
      }
    }
        } catch (error) {
          console.log(error.message)
  }
  }



test("Read the test.txt file and explain which language of code");


//   const { tools } = await mcpClient.listTools(); //Tool Discovery

// console.log(JSON.stringify(tools , null , 2))



// const result = await mcpClient.callTool({
//   name: "read_file",

//   arguments: {
//     file: "./test.txt"
//   }
// });

// console.log(result);