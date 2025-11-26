"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { use } from "react";
interface PageProps {
  params: {
    session: string;
  };
}

export default function page({ params }:  { params: Promise<{ session: string }> }) {
  const [input, setInput] = useState("");

  const {session} = use(params)
  const [messages, setMessages] = useState<{ role: string; content: string }[]>(
    []
  ); // list of chat messages
  const [loading, setLoading] = useState(false);

  const wsRef:any = useRef(null)
    useEffect(() => {
        async function fetchClientData() {
            const res = await fetch(`http://localhost:3003/session/${session}`);
            const json = await res.json();
            setMessages(json);
            }
            fetchClientData();
    }, [session]);

  useEffect(()=>{
    wsRef.current = new WebSocket('http://localhost:3003')
    wsRef.current.onmessage = (event:any)=>{
      console.log("messgae Recieving")
      const data =JSON.parse( event.data);
      setMessages((prev) =>{
        const lastMessage = prev[prev.length-1]
        console.log("checking session timing",lastMessage)
        if(lastMessage.role === 'bot'){
          lastMessage.content = lastMessage.content + data.content;
          return [ ...prev.slice(0,-1),{role:lastMessage.role,content:lastMessage.content}]
        }else{
          return [...prev,{role:data.role,content:data.content}]
        }
        });
    }
    return () => wsRef.current.close();
    
  },[])

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    // Add user message to history
    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
     wsRef.current.send(`{"sessionId":"${session}","content":"${input}"}`);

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
  //   const streaming = ()=>{

  //   const eventStream = new EventSource("http://localhost:3001/stream-api");
  //   eventStream.onmessage = (event) => {
  //     setMessages((prev) => {
  //       // If bot message already exists, update it
  //       const last = prev[prev.length - 1];
  //       if (last?.role === "bot") {
  //         return [
  //           ...prev.slice(0, -1),
  //           { role: "bot", content: last.content + event.data },
  //         ];
  //       } else {
  //         return [...prev, { role: "bot", content: event.data }];
  //       }
  //     });
  //   };
  //   eventStream.onerror = () => {
  //     eventStream.close();
  //   };
  // }
  // streaming();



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
