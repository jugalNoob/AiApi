import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: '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'
});

export const open = async (messages) => {

  const response = await client.chat.completions.create({
    model: "openai/gpt-4o",
    max_tokens: 500,
    messages: messages
  });

  return response;
};