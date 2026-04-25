import { GoogleGenAI, Type } from "@google/genai";
import { ClassificationResponse, NoteCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function categorizeNote(content: string): Promise<ClassificationResponse> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an expert meeting assistant. Your task is to categorize a meeting note into one of four categories:
    1. action: Something that needs to be done.
    2. decision: A conclusion reached during the meeting.
    3. problem: A blocker, risk, or issue identified.
    4. discussion: A point of debate or conversation that doesn't fit the others.

    For 'action', identify a possible title, priority (high, medium, low), and assignee if mentioned.
    For 'decision', identify the main decision as a title and a brief description.
    For 'problem', identify the problem type (e.g., Tech Blocker, Resource Risk, Policy Issue) and who reported it.
    For 'discussion', identify a catchy title.

    Note content: "${content}"
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: systemInstruction }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              enum: ["action", "decision", "problem", "discussion"],
              description: "The category of the note."
            },
            title: {
              type: Type.STRING,
              description: "A short, descriptive title for the note."
            },
            priority: {
              type: Type.STRING,
              enum: ["high", "medium", "low"],
              description: "Priority for action items."
            },
            assignee: {
              type: Type.STRING,
              description: "The person assigned to the action item."
            },
            dueDate: {
              type: Type.STRING,
              description: "The due date for the action item if mentioned."
            },
            type: {
              type: Type.STRING,
              description: "The type of problem (e.g., Tech Blocker)."
            },
            reportedBy: {
              type: Type.STRING,
              description: "The person who reported the problem."
            }
          },
          required: ["category"]
        }
      }
    });

    if (!response.text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(response.text) as ClassificationResponse;
  } catch (error) {
    console.error("Error categorizing note, using keyword fallback:", error);
    
    const text = content.toLowerCase();
    let category: NoteCategory = "discussion";
    
    if (text.match(/\b(bug|issue|problem|broken|fail|error|blocker|risk|crash|latency)\b/)) {
      category = "problem";
    } else if (text.match(/\b(decide|decision|agreed|chose|opted|will use)\b/)) {
      category = "decision";
    } else if (text.match(/\b(todo|fix|will|assign|action|implement|update|create|need to)\b/)) {
      category = "action";
    }

    return {
      category,
      title: content.slice(0, 50) + (content.length > 50 ? "..." : "")
    };
  }
}
