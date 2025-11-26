"use client";
import { useEffect, useRef, useState } from "react";
import { askBot } from "../action"; // server action

export default function page() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>(
    []
  ); // list of chat messages
  const [loading, setLoading] = useState(false);

  const wsRef: any = useRef(null);

  useEffect(() => {
    wsRef.current = new WebSocket("http://localhost:3001");
    wsRef.current.onMessage = (event: any) => {
      const data = event.data;
      console.log(data);
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage.role === "bot") {
          lastMessage.content = lastMessage.content + data.text;
        } else {
          return [...prev, { role: data.role, content: data.text }];
        }
        return prev;
      });
    };
    return () => wsRef.current.close();
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    // Add user message to history
    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    // Call server action for bot response
    // const stream = await askBot(input);

    //normal frontend Stream handling
    // const response = await fetch("http://localhost:3001/chat", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ message: input }),
    // });
    // const stream = response.body
    // const reader = stream?.getReader();
    // const decoder = new TextDecoder();
    // let result = "";

    // while (true) {
    //   const streamData= await reader?.read();
    //   result += decoder.decode(streamData?.value);
    //   console.log(streamData)
    //   // Update bot message progressively
    //   setMessages((prev) => {
    //     // If bot message already exists, update it
    //     const last = prev[prev.length - 1];
    //     if (last?.role === "bot") {
    //       return [...prev.slice(0, -1), { role: "bot", content: result }];
    //     }else{
    //     return [...prev, { role: "bot", content: result }];
    //     }
    //     // Otherwise, add new bot message
    //   });
    //   if (streamData?.done) break;
    // }

    //server side event implementation
    const streaming = () => {
      const eventStream = new EventSource("http://localhost:3002/stream-api");
      eventStream.onmessage = (event) => {
        setMessages((prev) => {
          // If bot message already exists, update it
          const last = prev[prev.length - 1];
          if (last?.role === "bot") {
            return [
              ...prev.slice(0, -1),
              { role: "bot", content: last.content + event.data },
            ];
          } else {
            return [...prev, { role: "bot", content: event.data }];
          }
        });
      };
      eventStream.onerror = () => {
        eventStream.close();
      };
    };
    streaming();

    setLoading(false);
    setInput(""); // clear input
  };

  return (
    <div style={{ maxWidth: "600px", margin: "auto", padding: "20px" }}>
      <h2>Chatbot</h2>

      {/* Chat history */}
      <div
        style={{
          border: "1px solid #ccc",
          padding: "10px",
          minHeight: "200px",
          marginBottom: "10px",
          whiteSpace: "pre-wrap",
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              textAlign: msg.role === "user" ? "right" : "left",
              margin: "5px 0",
            }}
          >
            <strong>{msg.role === "user" ? "You" : "Bot"}:</strong>{" "}
            {msg.content}
          </div>
        ))}
        {loading && <div>Bot is typing...</div>}
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          style={{ flex: 1, padding: "8px" }}
        />
        <button type="submit" disabled={!input || loading}>
          Send
        </button>
      </form>
    </div>
  );
}
