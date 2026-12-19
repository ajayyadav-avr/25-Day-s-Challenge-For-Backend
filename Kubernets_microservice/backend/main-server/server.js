import exprees from "express";
import morgan from "morgan";

const app = exprees();

app.use(exprees.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  let sum = 0;

  for (let i = 0; i < 1000000; i++) {
    sum += i;
  }
  res.status(200).json({ message: "Sum total", sum });
});

app.listen(3000, () => {
  console.log("server is running on port 3000");
});
