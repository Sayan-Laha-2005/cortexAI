import { getModel } from "../config/llmModels.js"

export const router = async (state) => {

    if (state.agent && state.agent !== "auto") {
        return {
            ...state,
            agent: state.agent
        }
    }

    if (state.file) {

        if (state.file?.mimetype === "application/pdf") {
            return {
                ...state, agent: "pdfRag"
            }
        }
        if (state.file?.mimetype?.startsWith("image/")) {
            return {
                ...state, agent: "imageAnalyzer"
            }
        }

    }



    const llm = await getModel("router")
    const prompt = `You are an agent router.

Available agents:

- chat
- search
- coding
- pdf
- ppt
- vision


Rules:

chat:
General conversation,
explanations,
learning,
questions.

search:
Current events,
latest information,
news,
real-time data,
recent developments,
internet lookup,
fact-checking.


coding:
Generate code,
debug code,
build projects,
architecture,
API design.


pdf:
Questions about generated PDFs,
Reading, summarizing,
extracting data from,
generating PDF documents,
or
doument context.


ppt:
Questions about generated ppts
or ppt context.

vision:
Generating, editing,
analyzing, or describing
visual images.

Return only in one word:

chat
search
coding
pdf
ppt
vision

User Query:
${state.prompt}

`
    const response = await llm.invoke(prompt)
    return {
        ...state,
        agent: response.content
            .trim()
            .toLowerCase()
    }

}
