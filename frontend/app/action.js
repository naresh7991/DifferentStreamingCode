"use server"
export async function askBot(message) {
  const response = await fetch("http://localhost:3001/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  console.log(response.body)
  return response.body; // return the stream
}