import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const GEMINI_KEY = process.env.GEMINI_KEY; // store key safely on Render

app.post("/", async (req, res) => {
  const { msg, ctx, reason } = req.body;

  try {
    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Original: "${msg}"\nContext: ${ctx}\nReason: "${reason}"\nGenerate 2 improved short alternative messages, each on a new line.`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 256,
      },
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Proxy call failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Gemini Proxy running on ${PORT}`));
