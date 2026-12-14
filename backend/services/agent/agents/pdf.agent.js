import { checkAgentLimit } from "../config/agentlimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"
import { generatePdf } from "../utils/generatePdf.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { uploadToS3 } from "../utils/uploadToS3.js"

export const pdfAgent = async (state) => {

    try {
        await checkAgentLimit(state.userId,"pdf")
        const llm = await getModel("pdf")

        const prompt = `
        You are an expert document writer. 


        Return ONLY valid JSON.
        Do not return markdown. 
        Do not return explanations.


Structure:

{
  "title": "",
  "subtitle": "",
  "sections": [
    {
      "heading": "Section Heading",
      "points": [
        "Bullet point 1",
        "Bullet point 2"
      ]
    }
  ]
}

Rules:
- Generate 4 to 8 sections (e.g., Introduction, Key Features, Architecture, Conclusion, etc.).
- Each section should have 3 to 6 concise bullet points.
- Output must start with { and end with }.

Topic: ${state.prompt}`

        const res = await llm.invoke(prompt)

        const data = JSON.parse(res.content)

        await deductCredits(state.userId, "pdf")

        const pdfBUffer = await generatePdf(data)

        const filename = `pdf-${Date.now()}.pdf`

        await uploadToS3(filename, pdfBUffer, "application/pdf")

        const downloadUrl = await getFromS3(filename, 24 * 60)

        return {
            ...state,
            aiResponse: `# PDF Generated

**${data.title}**

📥 [Download PDF](${downloadUrl})

_Link expires in 10 minutes._`
        }

    } catch (error) {
        console.log(error)
        return {
            ...state,
            aiResponse: error?.data?.message || "❌ Failed to Generate PDF.."
        }
    }
}