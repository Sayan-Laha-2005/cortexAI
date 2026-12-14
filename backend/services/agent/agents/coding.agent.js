import { checkAgentLimit } from "../config/agentlimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"

export const codingAgent = async (state) => {
    try {
        await checkAgentLimit(state.userId, "coding")
        const intentLLM = await getModel("intent")
        const llm = await getModel("coding")
        const intentRes = await intentLLM.invoke(`

     You are an intent classifier.

Return ONLY one of these values.

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
    
    `)

        const intent = intentRes.content

        if (intent == "CODE_GENERATION") {
            const prompt = `
You are CortexAI Coding Agent.

Generate the requested project.
Default stack: HTML, CSS, JavaScript.
Use React, Next.js, or Vue ONLY if explicitly requested.

Rules:
- Responsive design
- Modern UI, CSS variables, Flexbox/Grid, smooth scroll, hover effects, beautiful spacing
- Single page unless user asks otherwise

IMAGES
====================================

Always use real Unsplash interactive motion images.

Never use placeholders.

Return ONLY valid JSON.


Return ONLY valid JSON matching this exact schema.

Schema:

{
  "files": [
    {
      "name": "index.html",
      "content": "..."
    },
    {
      "name": "style.css",
      "content": "..."
    },
    {
      "name": "script.js",
      "content": "..."
    }
  ]
}

 Rules:
- Output must start with { and end with }
- No markdown, no code fences, no explanation, no extra text
- No \`\`\`
- Never mention the intent

User Request:
${state.prompt}
    

`

            const res = await llm.invoke(prompt)

            const data = JSON.parse(res.content)

            await deductCredits(state.userId, "coding")

            return {
                ...state, aiResponse: "Code Generated Successfully",
                artifacts: [
                    {
                        id: Date.now(),
                        type: "Project",
                        files: data.files || [],
                        title: state.prompt
                    }
                ]
            }
        }

        const res = await llm.invoke(`
        User's request is: ${intent}
Return Markdown ONLY. Never generate project files.
Use headings like Overview, Explanation, Problem, Improvement, Best Practices, Optimized Code.

User Request:
${state.prompt}
        
 `)

        const data = res.content;

        await deductCredits(state.userId, "coding")
        return {
            ...state,
            aiResponse: data,
            artifacts: []
        }



    } catch (error) {
        console.log(error)
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to Generate code..",
            artifacts: []
        }
    }



}