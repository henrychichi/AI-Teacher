import { GoogleGenAI, Type, Modality } from "@google/genai";
import { LessonPlan, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

async function generateImage(prompt: string): Promise<string | undefined> {
  try {
    // Switched to gemini-2.5-flash-image for significantly faster generation speed compared to Imagen 3
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt + ", educational, clear, high quality illustration" }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
      return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
    }
    return undefined;
  } catch (error) {
    console.warn("Image generation failed for prompt:", prompt, error);
    return undefined;
  }
}

export const generateLesson = async (topic: string, level: string = 'Beginner'): Promise<LessonPlan> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `Create a comprehensive, detailed, and structured lesson plan about "${topic}" for a ${level} level student. 
  The lesson should be educational, easy to understand, and visually structured.
  
  Structure Requirements:
  1. Include an introduction.
  2. Include 3 distinct main sections with detailed, comprehensive lecture notes (at least 2-3 paragraphs per section).
  3. Use Markdown formatting effectively:
     - Use **bold** for key terms.
     - Use Markdown Tables to compare concepts, show data, or list pros/cons where applicable.
     - Use Code Blocks (\`\`\`language ... \`\`\`) if the topic involves programming, math formulas, or structured data.
  4. Include a key takeaway for each section.
  5. Include a 3-question quiz at the end.
  
  For each of the 3 sections, provide a 'imageDescription' field: a detailed, descriptive prompt for an AI image generator to create an educational illustration or photo that explains the concept of that specific section.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction: "You are an expert, encouraging, and clear AI teacher. Your goal is to provide full, export-worthy lecture notes that explain complex topics simply and effectively. Use tables and code blocks to make information denser and easier to read.",
      // Set thinkingBudget to 0 to prioritize speed/latency over complex reasoning depth
      thinkingConfig: { thinkingBudget: 0 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          title: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
          estimatedDuration: { type: Type.STRING },
          introduction: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                content: { type: Type.STRING, description: "The main educational content of this section. Use markdown tables and code blocks where useful. Provide detailed explanations." },
                keyPoint: { type: Type.STRING, description: "A short, memorable summary sentence for this section." },
                imageDescription: { type: Type.STRING, description: "A prompt to generate an educational image for this section. Describe the visual elements clearly." }
              },
              required: ["heading", "content", "keyPoint", "imageDescription"]
            }
          },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "A list of 4 possible answers" 
                },
                correctAnswerIndex: { type: Type.INTEGER, description: "The index (0-3) of the correct option" },
                explanation: { type: Type.STRING, description: "Brief explanation why this answer is correct" }
              },
              required: ["question", "options", "correctAnswerIndex", "explanation"]
            }
          }
        },
        required: ["topic", "title", "difficulty", "estimatedDuration", "introduction", "sections", "quiz"]
      }
    }
  });

  if (!response.text) {
    throw new Error("No response from AI Teacher");
  }

  const lessonPlan = JSON.parse(response.text) as LessonPlan;

  // Generate images for sections in parallel
  // We limit to the sections provided (usually 3)
  const sectionsWithImages = await Promise.all(lessonPlan.sections.map(async (section) => {
    if (section.imageDescription) {
      const imageUrl = await generateImage(section.imageDescription);
      return { ...section, imageUrl };
    }
    return section;
  }));

  return {
    ...lessonPlan,
    sections: sectionsWithImages
  };
};

export const askLessonQuestion = async (
  lessonPlan: LessonPlan,
  history: ChatMessage[],
  question: string
): Promise<string> => {
  const model = "gemini-2.5-flash";
  
  // Construct context from the lesson plan
  const lessonContext = `
    LESSON TITLE: ${lessonPlan.title}
    TOPIC: ${lessonPlan.topic}
    LEVEL: ${lessonPlan.difficulty}
    INTRODUCTION: ${lessonPlan.introduction}
    
    CONTENT:
    ${lessonPlan.sections.map((s, i) => `SECTION ${i+1}: ${s.heading}\n${s.content}\nKey Point: ${s.keyPoint}`).join('\n\n')}
  `;

  // Format conversation history
  const conversationContext = history.map(h => `${h.role === 'user' ? 'Student' : 'Teacher'}: ${h.content}`).join('\n');

  const prompt = `
    You are a helpful, patient, and knowledgeable AI Teacher. 
    The student has just gone through the lesson provided in the context below.
    They have a follow-up question or need clarification.
    
    LESSON CONTEXT:
    ${lessonContext}

    CONVERSATION HISTORY:
    ${conversationContext}

    STUDENT QUESTION:
    ${question}

    INSTRUCTIONS:
    1. Answer the student's question clearly and concisely.
    2. Use the Lesson Context as your primary source of truth. If the answer is in the lesson, explain it using different words to help understanding.
    3. If the question asks about something outside the immediate lesson text but related to the topic, use your general knowledge to answer helpfuly.
    4. Be encouraging and polite.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 0 }, // Fast response for chat
    }
  });

  return response.text || "I'm sorry, I couldn't generate a response right now.";
};
