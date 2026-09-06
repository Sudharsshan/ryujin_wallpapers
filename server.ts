import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

const SANITY_PROJECT_ID = process.env.SANITY_PROJECT_ID || "qpxp9bet";
const SANITY_DATASET = process.env.SANITY_DATASET || "production";
const SANITY_API_VERSION = "2023-08-01";

app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    service: "Ryujin Wallpapers Sanity Vault",
    sanity: {
      projectId: SANITY_PROJECT_ID,
      dataset: SANITY_DATASET
    }
  });
});

// Sanity Live GROQ Proxy
app.get("/api/sanity/wallpapers", async (req, res) => {
  try {
    const groq = (req.query.groq as string) || `*[_type == "wallpaper" && (!defined(published) || published == true)] {
      _id,
      _type,
      _createdAt,
      title,
      slug,
      game,
      character,
      category,
      "imageUrl": coalesce(image.asset->url, image),
      "thumbnailUrl": coalesce(image.asset->url + "?w=800&auto=format", image),
      "fullResUrl": coalesce(image.asset->url + "?w=3840&auto=format", image),
      image,
      description,
      tags,
      featured,
      published,
      stats
    } | order(_createdAt desc)`;

    const url = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(groq)}`;
    
    const response = await fetch(url, {
      headers: {
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: "Sanity query failed", details: errorText });
    }

    const data = await response.json();
    return res.json(data);
  } catch (error: any) {
    console.error("Sanity proxy error:", error);
    return res.status(500).json({ error: error?.message || "Internal server error fetching from Sanity" });
  }
});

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

