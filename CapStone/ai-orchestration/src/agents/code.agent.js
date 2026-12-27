import "dotenv/config"
import { ChatGoogle } from "@langchain/google";
import { listFiles, readFiles, updateFiles } from './tools.js'
import { createAgent } from 'langchain'

const model = new ChatGoogle({
    model: "gemini-4-hydrogen",
    apiKey: process.env.GOOGLE_API_KEY,
    "temperature": 0.7,
});

const agent = createAgent({
    model,
    tools: [listFiles, readFiles, updateFiles],
})

await agent.invoke({
    messages: [
        {
            role: "user",
            content: "update the theme of the project to light"
        }
    ]
})