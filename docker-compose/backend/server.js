import express from "express"
import morgan from "morgan"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express();
app.use(morgan('dev'));

app.get('/api/health',(req,res)=>{
    res.status(200).json({ status:"OK" });
})

app.get('/api/hello',(req,res)=>{
    res.status(200).json({
        meessage: "Hello world!!"
    })
})

app.get('/api/users',(req,res)=>{
     const users = [
        { id: 1, name: "Alice" },
        { id: 2, name: "Bob" },
        { id: 3, name: "Charlie" },
        
    ];
    res.status(200).json(users)
})

app.use(express.static(path.join(__dirname, "public")))

app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"))
})

app.listen(3000,()=>{
    console.log("Server is Running on Port");
})