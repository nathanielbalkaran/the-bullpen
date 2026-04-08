import { GoogleGenerativeAI } from '@google/generative-ai';

async function run() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
     const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
     const res = await model.generateContent("hello");
     console.log("gemini-1.5-flash SUCCESS");
  } catch(e) {
     console.error("gemini-1.5-flash ERROR:", e.message);
  }

  try {
     const model2 = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
     const res2 = await model2.generateContent("hello");
     console.log("gemini-1.5-flash-latest SUCCESS");
  } catch(e) {
     console.error("gemini-1.5-flash-latest ERROR:", e.message);
  }

  try {
     const model3 = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
     const res3 = await model3.generateContent("hello");
     console.log("gemini-1.5-pro SUCCESS");
  } catch(e) {
     console.error("gemini-1.5-pro ERROR:", e.message);
  }
}

run();
