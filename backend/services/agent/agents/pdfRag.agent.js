import fs from "fs"
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { vectorStore } from "../config/vectorDb.js";
import { getModel } from "../config/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { deductCredits } from "../utils/deductCredits.js";
import { checkAgentLimit } from "../config/agentlimit.js";


export const pdfRag = async (state) => {
    try {
        await checkAgentLimit(state.userId,"pdf")

        // 1. Read the uploaded PDF file from the temporary path
        const buffer = fs.readFileSync(state.file.path)

        // 2. Parse the buffer into text
        const pdf = new PDFParse({ data: buffer });
        const result = await pdf.getText();
        const text = result.text;

        // 3. Split text into smaller chunks
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });
        const docs = await splitter.createDocuments([text]);

        // 4. Use Qdrant when configured; fall back to the extracted PDF text.
        let context = text.slice(0, 30000)
        if (process.env.QDRANT_URL) {
            try {
                const collectionName = `pdf-${Date.now()}`;
                const store = await vectorStore(docs, collectionName);
                const relevantDocs = await store.similaritySearch(state.prompt, 5);
                context = relevantDocs.map((d) => d.pageContent).join("\n\n");
            } catch (error) {
                console.warn("PDF vector search unavailable; using PDF text:", error.message)
            }
        }

        // 6. Generate response using the LLM with retrieved context
        const llm = await getModel("pdfRag");

        const messages = [
            new SystemMessage(`You are CortexAI PDF Assistant.
Answer ONLY from the uploaded PDF.
Never make up information.
If the answer is not present in the PDF, reply: "I could not find this information in the uploaded PDF."
Use Markdown formatting.`),
            new HumanMessage(`
                Context:\n${context}\n\nQuestion:\n${state.prompt}`),
        ];

        const response = await llm.invoke(messages)
        // 7. Deduct user credits
        await deductCredits(state.userId, "pdf");

        return {
            ...state,
            aiResponse: response.content,
        };




    } catch (error) {
        console.error(error);
        return {
            ...state,
            aiResponse: error?.data?.message || "Failed to analyze PDF",
        };
    } finally {
        if (state.file?.path) {
            fs.unlinkSync(state.file.path);
        }
    }
}
