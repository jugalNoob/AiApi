import path from "node:path";
import { fileURLToPath } from "node:url";
import axios from 'axios'
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import OpenAI from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));


  // ---------------------------------
  // 1. MCP server location
  // ---------------------------------

  const serverPath = path.resolve(__dirname, './server.tool');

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



    const client = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: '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',
    });


const res = await client.chat.completions.create({
  model: "openai/gpt-4o",
  max_tokens: 3000,
  messages,
  tools: formattedTools,
  stream: false
});



const assistantMessage = res.choices[0].message;

// console.log(assistantMessage);

messages.push(assistantMessage);

if (assistantMessage.tool_calls?.length > 0) {

  for (const toolcall of assistantMessage.tool_calls) {

    const toolname = toolcall.function.name;

    let toolArgs = toolcall.function.arguments;

    if (typeof toolArgs === "string") {
      toolArgs = JSON.parse(toolArgs);
    }

    const result = await mcpClient.callTool({
      name: toolname,
      arguments: toolArgs
    });

    const toolcontect =
      result.content
        ?.filter(e => e.type === "text")
        .map(e => e.text)
        .join("\n") || "No output returned.";

    messages.push({
      role: "tool",
      tool_call_id: toolcall.id,
      content: toolcontect
    });
  }

  const finalResponse = await client.chat.completions.create({
    model: "openai/gpt-4o",
    max_tokens: 3000,
    messages,
    stream: false
  });

  const final = finalResponse.choices[0].message.content;

  console.log(final);
}

        } catch (error) {
          console.log(error.message)
  }
  }



test("Read the txt.txt explain ");




//   const { tools } = await mcpClient.listTools(); //Tool Discovery

// console.log(JSON.stringify(tools , null , 2))



// const result = await mcpClient.callTool({
//   name: "read_file",

//   arguments: {
//     file: "./test.txt"
//   }
// });

// console.log(result);