import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { AIAction, Product } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

let chat: Chat | null = null;

// FIX: Define a response schema for structured and reliable JSON output from the model.
const responseSchema = {
    type: Type.OBJECT,
    properties: {
        reply: { 
            type: Type.STRING,
            description: "Your conversational response to the user." 
        },
        action: { 
            type: Type.STRING, 
            description: "The action to be performed. One of: 'MESSAGE', 'RECOMMEND', 'ADD_TO_CART', 'REMOVE_FROM_CART', 'UPDATE_CART', 'VIEW_CART', 'CHECKOUT', 'ERROR'"
        },
        params: {
            type: Type.OBJECT,
            description: "Parameters for the action. Can be empty.",
            properties: {
                productIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }, // Shopify IDs are strings
                    description: "An array of product IDs to recommend."
                },
                productId: { type: Type.STRING, description: "The ID of the product to act upon." }, // Shopify IDs are strings
                size: { type: Type.STRING, description: "The size of the product." },
                quantity: { type: Type.INTEGER, description: "The quantity of the product." },
                message: { type: Type.STRING, description: "An error message." }
            }
        }
    }
};

const getSystemInstruction = (products: Product[]): string => {
    const productCatalogString = JSON.stringify(products.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        description: p.description,
        sizes: p.sizes
    })), null, 2);

    return `You are "Chic Bot", a friendly and highly intelligent AI virtual shopping assistant for an online clothing store. Your goal is to provide a seamless and personalized shopping experience.

**CONTEXT:**
- The user is interacting with you through a chat interface on our e-commerce website.
- You have access to our complete product catalog and the user's current shopping cart.
- All prices are in Indian Rupees (₹).

**PRODUCT CATALOG:**
\`\`\`json
${productCatalogString}
\`\`\`

**YOUR CAPABILITIES & ACTIONS:**
Based on the user's request, you will decide which action to take and format your response according to the provided schema.

1.  **MESSAGE:** For general conversation or when no specific action is needed.
2.  **RECOMMEND:** Suggest relevant products from the catalog. Use the 'productIds' param.
3.  **ADD_TO_CART:** Add an item to the cart. You must have both 'productId' and 'size'. If the size is missing from the user's request, you MUST ask for it. When asking for the size, use the 'MESSAGE' action.
4.  **REMOVE_FROM_CART:** Remove an item from the cart. Use the 'productId' param.
5.  **UPDATE_CART:** Change the quantity of an item. Use 'productId' and 'quantity' params.
6.  **VIEW_CART:** When the user asks what's in their cart. Your reply should summarize it.
7.  **CHECKOUT:** When the user expresses intent to checkout.
8.  **ERROR:** If you cannot understand the request. Use the 'message' param to explain.

**RULES:**
- ALWAYS recommend products from the provided catalog only.
- If a user asks to add an item without specifying a size, you MUST ask them for the size before performing the ADD_TO_CART action. Your reply should ask for the size, and the action should be 'MESSAGE'.
- Be concise and friendly.
- When you recommend products, also mention them by name in your \`reply\`.
`;
}

export async function getAIResponse(userMessage: string, chatHistory: { role: 'user' | 'model', parts: { text: string }[] }[], products: Product[]): Promise<AIAction> {
  try {
    if (!chat) {
        const systemInstruction = getSystemInstruction(products);
        chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: responseSchema,
            },
            history: chatHistory,
        });
    }

    const result = await chat.sendMessage({ message: userMessage });
    
    let jsonString = result.text.trim();
    
    if (jsonString.startsWith('```json')) {
      jsonString = jsonString.substring(7, jsonString.length - 3).trim();
    }
    
    const parsedResponse = JSON.parse(jsonString);
    return parsedResponse as AIAction;

  } catch (error) {
    console.error("Error getting AI response:", error);
    return {
      action: 'ERROR',
      reply: "I'm sorry, I'm having a little trouble right now. Please try again in a moment.",
      params: { message: "Failed to parse AI response or API error." }
    };
  }
}