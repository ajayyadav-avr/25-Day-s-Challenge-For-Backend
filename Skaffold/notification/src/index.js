import dotenv from 'dotenv' 
import express from 'express'
import morgan from 'morgan'
import axios from 'axios'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000;

app.use(express.json())
app.use(morgan('dev'))

app.get('/api/notification', async (req,res)=>{
   const response = await axios.get("http://core-service/")
   res.send(`Notification service says: ${response.data}`)
})

app.listen(PORT, () => {
  console.log(`notification listening on ${PORT}`);
})