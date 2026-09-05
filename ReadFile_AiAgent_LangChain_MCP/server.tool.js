import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs/promises";

const server = new McpServer({
  name: "user-database-server",
  version: "1.0.0",
});

server.tool(
  "read_file",
  "Read a file and return its contents",
  {
    file: z.string().describe("Path of the file to read"),
  },

  async ({ file }) => {
    try {
      const content = await fs.readFile(file, "utf-8");

      return {
        content: [
          {
            type: "text",
            text: content,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error reading file: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
);

const transport = new StdioServerTransport();

await server.connect(transport);