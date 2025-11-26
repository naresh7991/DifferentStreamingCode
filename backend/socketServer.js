import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { WebSocketServer } from "ws";

const app = express();
app.use(express.json());
app.use(cors());

const sessionDir = path.join(process.cwd(), "sessions");
if (!fs.existsSync(sessionDir)) {
  fs.mkdirSync(sessionDir);
}

const getFilePath = (sessionId) => path.join(sessionDir, `${sessionId}.json`);

app.get("/session/:id", (req, res) => {
  const sessionId = req.params.id;
  const filePath = getFilePath(sessionId);
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, "utf-8");
    const {messages} = JSON.parse(data);
    res.json(messages)
  }else{
  const messages = []
  res.json([])
  }
});

const server = app.listen("3003", () => {
  console.log("server listen to port 3003");
});

const wss = new WebSocketServer({ server });
wss.on("connection", (ws) => {
  console.log("client Connected");
  ws.on("message", async (message) => {
    console.log(message.toString())
    const { sessionId, content } = JSON.parse(message.toString());
    console.log(`user Message:${content}`);
    const filePath = getFilePath(sessionId);
    console.log('filepath',filePath)
    const session = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, "utf-8"))
      : { id: sessionId, messages: [] };
    session.messages.push({ role: "user", content, timestamp: Date.now() });
    fs.writeFileSync(filePath, JSON.stringify(session, null, 2));
    const chunks = [
      "Hello, ",
      "this is a ",
      "streamed response ",
      "from your chatbot!",
    ];

    let i = 0;
    const interval = setInterval(() => {
      ws.send(`{ "role": "bot", "content":"${chunks[i]}" }`);
      const lastMessage = session.messages[session.messages.length];
      if(i>0){
        session.messages[session.messages.length-1].content = session.messages[session.messages.length-1].content + chunks[i]
      }else{
        session.messages.push({
        role: "bot",
        content: chunks[i],
        timestamp: Date.now(),
      });
      }

      i++;
      if (i >= chunks.length) {
        clearInterval(interval);
        fs.writeFileSync(filePath, JSON.stringify(session, null, 2));
      }
    }, 1000);
  });
  ws.on("close", () => {
    console.log("client Disconnected");
  });
});
