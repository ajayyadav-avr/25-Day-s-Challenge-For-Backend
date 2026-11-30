import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const port = process.env.PORT ?? 3000;

async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exitCode = 1;
});
