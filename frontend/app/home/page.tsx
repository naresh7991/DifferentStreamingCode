"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

const Page = () => {
  const [input, setInput] = useState("");
  const router = useRouter();

  const handleSubmit = (path:string) => {
    if (input && path == 'socketChat') {
      router.push(`/${path}/${input}`); // navigate to /[slug]
    }else{
      if(['frontendChat','sseChat'].includes(path)){
        router.push(`/${path}`)
      }
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          width: "100%",
          padding: "1rem",
        }}
      >
                <div style={{
          flex:1,
          padding:'1rem',
          border:'2px solid white',
          borderRadius:'10',
        }}>
          <h1>
            Frontend Streaming chat
          </h1>
          <button
            onClick={() => {
              handleSubmit('frontendChat');
            }}
            style={{
              backgroundColor:'white',
              color:'black',
              border:'2px solid white',
              borderRadius:'10%',
              padding :'10px'
            }}
          >
            Open
          </button>
        </div>
                <div style={{
          flex:1,
          padding:'1rem',
          border:'2px solid white',
          borderRadius:'10',
        }}>
          <h2>
            sse Event streaming 
          </h2>
          <button
            onClick={() => {
              handleSubmit('sseChat');
            }}
            style={{
              backgroundColor:'white',
              color:'black',
              border:'2px solid white',
              borderRadius:'10%',
              padding :'10px'
            }}
          >
            Open
          </button>
        </div>
        <div style={{
          flex:1,
          padding:'1rem',
          border:'2px solid white',
          borderRadius:'10',
        }}>
          <h2>
            Socket Programming chat
          </h2>
          <h3>Enter chat Id</h3>
          <input
            type="text"
            style={{
              border: "2px solid white",
            }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            onClick={() => {
              handleSubmit('socketChat');
            }}
            style={{
              backgroundColor:'white',
              color:'black',
              border:'2px solid white',
              borderRadius:'10%',
              padding :'10px'
            }}
          >
            Open
          </button>
        </div>
      </div>
    </div>
  );
};

export default Page;
