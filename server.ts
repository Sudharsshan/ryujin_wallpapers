import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import healthHandler from "./api/health";
import wallpapersHandler from "./api/sanity/wallpapers";
import downloadHandler from "./api/download";

dotenv.config();

const app = express();
const PORT = 3000;

app.disable("x-powered-by");
app.use(express.json());

// Reuse the Vercel-compatible serverless handlers inside Express for local/AI Studio runtime
app.get("/api/health", (req, res) => healthHandler(req, res));
app.get("/api/sanity/wallpapers", (req, res) => wallpapersHandler(req, res));
app.get("/api/download", (req, res) => downloadHandler(req, res));

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ryujin Wallpapers Server running at http://localhost:${PORT}`);
  });
}

startServer();
