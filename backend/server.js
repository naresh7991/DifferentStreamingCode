// server.js
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Transfer-Encoding", "chunked");

  const { message } = req.body;
  console.log("User asked:", message);

  // Dummy response chunks
  const chunks = [
    "Hello, ",
    "this is a dummy ",
    "streamed response ",
    "from your backend!"
  ];

  // Send chunks one by one with delay
  for (const chunk of chunks) {
    res.write(chunk);
    await new Promise((resolve) => setTimeout(resolve, 500)); // simulate delay
  }

  res.end(); // close stream
});

app.listen(3001, () => {
  console.log("Dummy backend running on http://localhost:3001");
});
