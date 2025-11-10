// src/services/groq.service.js
import Groq from "groq-sdk";
import { sequelize } from "../../config/database.js";
import { DataTypes, Op } from "sequelize";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ✅ Model (same as your crawler)
const PageContent = sequelize.define("PageContent", {
    url: { type: DataTypes.STRING, allowNull: false, unique: true },
    title: { type: DataTypes.STRING },
    content: { type: DataTypes.TEXT("long") },
});

// 🧠 In-memory session store
const sessionStore = new Map();

export async function getGroqReply(userText, LLM, sessionId) {
    console.log("🧠 Generating AI reply for:", userText);

    try {
        // 1️⃣ Search relevant content from your crawled DB
        const matchedPages = await PageContent.findAll({
            // where: {
            //     content: {
            //         [Op.like]: `%${userText.split(" ").slice(0, 3).join("%")}%`,
            //     },
            // },
        });

        // ✅ Limit each page to avoid 413
        const contextText = matchedPages
            .map((p) => `From ${p.url}:\n${p.content.slice(0, 600)}...`) // reduced slice
            .join("\n\n");

        const knowledgePrompt = contextText
            ? `Use ONLY the below website data to answer:\n\n${contextText}\n\nIf not found, say: "Sorry, I couldn't find that information."`
            : `No site data found. Say: "Sorry, I don't have that info."`;

        // 🗂️ Retrieve chat history, trim earlier
        let sessionHistory = sessionStore.get(sessionId) || [];
        sessionHistory = sessionHistory.slice(-6); // tighter history window

        // ✅ Lightweight system prompt
        const systemPrompt = {
            role: "system",
            content: `You are an AI assistant for Chennai Mobile. 
If info not in data, say you cannot find it.
Keep answer short. Do not hallucinate.`
        };

        // 🧠 Build conversation
        let messages = [
            systemPrompt,
            { role: "system", content: knowledgePrompt },
            ...sessionHistory,
            { role: "user", content: userText }
        ];

        // ✅ Hard safety trim of request token load
        messages = messages.map(m => ({
            ...m,
            content: m.content.slice(0, 800) // strict cap per message
        }));

        // 🔥 Call Groq API
        const completion = await groq.chat.completions.create({
            model: LLM,
            messages,
            temperature: 0.4
        });

        const aiText = completion?.choices?.[0]?.message?.content ||
            "Sorry, I didn’t understand.";

        // 🧾 Store last 8 messages only
        sessionHistory.push({ role: "user", content: userText });
        sessionHistory.push({ role: "assistant", content: aiText });
        sessionStore.set(sessionId, sessionHistory.slice(-8));

        return aiText;


    } catch (err) {
        console.error("🔥 Groq AI Error:", err);
        return "AI service error.";
    }
}
