import express from "express";
import cors from 'cors';
const app = express();
app.use(cors());

app.get('/stream-api', async (req,res)=>{
    res.header('content-type',"text/event-stream");
    res.header('cache-control',"no-cache")
    res.header('Connection',"keep-alive")

    const chunks = [
    "Hello, this is the first chunk.",
    "Now streaming the second chunk...",
    "Here comes the third chunk.",
    "Almost done, fourth chunk.",
    "Final chunk — stream will close."
    ];

    let i =0;
    const interval = setInterval(()=>{
        res.write(`data: ${chunks[i]}\n\n`);
        i++;
        if(i>=chunks.length){
            res.end()
        }
    },1000)
})

app.listen(3002, () => {
  console.log("Dummy SSE server running on http://localhost:3002");
});