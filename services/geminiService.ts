import { GoogleGenAI } from "@google/genai";
import { RepoData } from "../types";

const SYSTEM_INSTRUCTION = `
You are a senior software architect and code analyst. 
Your goal is to analyze GitHub repository metadata, file structure, and README content to provide a concise but high-level technical summary.
Focus on:
1. What the project does (Core functionality).
2. The tech stack (Languages, Frameworks, key libraries identified from file names like package.json, requirements.txt, etc.).
3. Architecture patterns (if visible, e.g., MVC, Microservices).
4. Key features or interesting algorithms.
Keep the tone professional and insightful.
`;

export const analyzeRepo = async (data: RepoData): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("Gemini API Key is missing");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Prepare context
    // We can't send the whole tree if it's huge, so we filter interesting files and top level structure
    const structureSample = data.tree
        .filter(item => item.type === 'blob')
        .map(item => item.path)
        .slice(0, 300) // Limit to top 300 files to save tokens
        .join('\n');

    const readmeSnippet = data.readmeContent ? data.readmeContent.slice(0, 5000) : "No README available.";

    const prompt = `
    Analyze this repository: ${data.details.full_name}
    Description: ${data.details.description || 'N/A'}
    
    Languages: ${Object.keys(data.languages).join(', ')}

    File Structure (Truncated):
    ${structureSample}

    README Content (Truncated):
    ${readmeSnippet}

    Please provide a structured technical summary.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
            }
        });
        return response.text || "No analysis generated.";
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw error;
    }
};

export const askRepoQuestion = async (data: RepoData, question: string, chatHistory: {role: string, content: string}[] = []): Promise<string> => {
     if (!process.env.API_KEY) {
        throw new Error("Gemini API Key is missing");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Construct prompt with context
    const structureSample = data.tree
        .filter(item => item.type === 'blob')
        .map(item => item.path)
        .slice(0, 300) 
        .join('\n');
    
    const readmeSnippet = data.readmeContent ? data.readmeContent.slice(0, 3000) : "No README available.";

    const context = `
    Context for Repository: ${data.details.full_name}
    Structure: ${structureSample}
    README: ${readmeSnippet}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${context}\n\nUser Question: ${question}`,
        config: {
            systemInstruction: "You are a helpful assistant for a GitHub repository visualizer. Answer the user's questions about the codebase based on the provided file structure and README context.",
        }
    });

    return response.text || "I couldn't generate an answer.";
}