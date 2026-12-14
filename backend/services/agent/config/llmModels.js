import "dotenv/config";

import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatOpenRouter } from "@langchain/openrouter";

const openrouter = new ChatOpenRouter({
  model: "deepseek/deepseek-chat",
    apiKey: process.env.OPENROUTER_API_KEY,
  temperature:0,
  maxTokens: 8192,
  // other params...
});


const groq = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.GROQ_API_KEY,
    temperature: 0,
    maxTokens: undefined,
    maxRetries: 2,
    // other params...
})


const gemini = new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite",
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0,
    maxRetries: 2,
    // other params...
})

export const getModel=async (agent) => {
    switch (agent) {
        case "chat":
            return groq;
        case "router":
            return groq;
        case "coding":
            return openrouter;
        case "imageAnalyzer":
            return gemini;
    
        default:
            return groq;
    }
}
