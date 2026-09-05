import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { loadMcpTools } from "@langchain/mcp-adapters";
import { ChatOpenRouter } from "@langchain/openrouter";
// If using official OpenAI directly: import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  // 1. Point to your MCP tool server
  const serverPath = path.resolve(__dirname, "./server.tool");

  const transport = new StdioClientTransport({
    command: "node",
    args: [serverPath],
  });

  const mcpClient = new Client({
    name: "langchain-file-client",
    version: "1.0.0",
  });

  await mcpClient.connect(transport);

  try {
    // 2. Automatically load and adapt MCP tools to LangChain tools
    const tools = await loadMcpTools("file-server", mcpClient, {
      throwOnLoadError: true,
      prefixToolNameWithServerName: false,
      useStandardContentBlocks: true,
    });

    console.log(
      "Available tools:",
      tools.map((t) => t.name)
    );

    // 3. Initialize the Model
    const model = new ChatOpenRouter({
      model: "openai/gpt-4o",
      maxTokens: 3000,
      temperature: 0,
      apiKey: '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',
    });

    // 4. Create the LangGraph React Agent
    const agent = createReactAgent({
      llm: model,
      tools,
      prompt:
        "You are an assistant with access to file tools. Use the provided tools whenever you need to read or inspect files.",
    });

    // 5. Invoke the Agent
    const response = await agent.invoke({
      messages: [
        {
          role: "user",
          content: "Read the txt.txt explain",
        },
      ],
    });

    const finalAnswer = response.messages[response.messages.length - 1];

    console.log("\nAgent Response:\n", finalAnswer.content);
  } finally {
    // 6. Ensure transport/client closes cleanly
    await mcpClient.close();
  }
}

main().catch(console.error);