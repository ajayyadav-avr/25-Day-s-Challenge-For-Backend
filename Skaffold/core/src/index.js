import dotenv from 'dotenv' 
import express from 'express'
import morgan from 'morgan'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000;

app.use(express.json())
app.use(morgan('dev'))

app.get('/',(req,res)=>{
    let sum = 0;
    for(let i=0; i<1000000; i++){
        sum += i
    }
    res.send(`hello from updated core! sum is ${sum}`)
})

app.listen(PORT, () => {
  console.log(`core listening on ${PORT}`);
})