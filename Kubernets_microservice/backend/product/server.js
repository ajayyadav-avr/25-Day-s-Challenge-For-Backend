import exprees from "express";
import morgan from "morgan";
import axios from "axios";

const app = exprees();

app.use(exprees.json());
app.use(morgan("dev"));

app.get("/api/product",async (req, res) => {
    const response = await axios.get("http://main-server-service/");
    res.send(response.data)
});

app.listen(8080, () => {
  console.log("server is running on port 8080");
});
