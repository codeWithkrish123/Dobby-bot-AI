import "dotenv/config";
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import multer from "multer"; 
import OpenAI from "openai";
import fs from "fs";

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());


// const upload = multer({ dest: "uploads/" });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

//Chat Route
app.post("/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "message must be a non-empty string" });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "Server misconfigured: missing OPENAI_API_KEY" });
  }

  try {
    if (process.env.MOCK === "true") {
      return res.json({ reply: `MOCK: You said: ${message}` });
    }

    const model = process.env.MODEL || "gpt-4o-mini";
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        {
          role: "system",
          content: "You are Dobbing, an AI assistant that helps users with image processing tasks and general questions.",
        },
        { role: "user", content: message },
      ],
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (error) {
    console.error(error);
    const status = error?.status || 500;
    const code = error?.code || "internal_error";
    const msg = error?.error?.message || error?.message || "Something went wrong";
    res.status(status).json({ error: msg, code });
  }
});

//Image Generate Route
// app.post("/image/generate", async (req, res) => {
//   const { prompt } = req.body;
//   if (!prompt) return res.status(400).json({ error: "Missing prompt" });

//   try {
//     const result = await openai.images.generate({
//       model: "gpt-image-1",
//       prompt,
//       size: "1024x1024",
//     });

//     const imageUrl = result.data[0].url;
//     res.json({ imageUrl });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: error.message });
//   }
// });

//Image Edit Route
// app.post("/image/edit", upload.single("image"), async (req, res) => {
//   const { prompt } = req.body;
//   const imageFile = req.file;

//   if (!imageFile) return res.status(400).json({ error: "No image file uploaded" });
//   if (!prompt) return res.status(400).json({ error: "Missing prompt" });

//   try {
//     const result = await openai.images.edit({
//       model: "gpt-image-1",
//       image: fs.createReadStream(imageFile.path),
//       prompt,
//       size: "1024x1024",
//     });

//     fs.unlinkSync(imageFile.path); // cleanup temp file

//     const imageUrl = result.data[0].url;
//     res.json({ imageUrl });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: error.message });
//   }
// });

app.listen(port, () => console.log(`🚀 Dobbing running on http://localhost:${port}`));
