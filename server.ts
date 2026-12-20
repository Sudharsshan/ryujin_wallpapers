import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

const SANITY_PROJECT_ID = process.env.SANITY_PROJECT_ID || "qpxp9bet";
const SANITY_DATASET = process.env.SANITY_DATASET || "production";
const SANITY_API_VERSION = process.env.SANITY_API_VERSION || "2023-08-01";

app.use(express.json());

// Server-side helper to safely resolve Sanity image references without leaking project IDs
function resolveSanityAssetUrl(imageOrRef: any, width?: number): string {
  if (!imageOrRef) return "";
  if (typeof imageOrRef === "string") {
    if (imageOrRef.startsWith("http")) {
      return width ? `${imageOrRef}${imageOrRef.includes("?") ? "&" : "?"}w=${width}&auto=format` : imageOrRef;
    }
    if (imageOrRef.startsWith("image-")) {
      const parts = imageOrRef.split("-");
      if (parts.length >= 4) {
        const id = parts[1];
        const dimensions = parts[2];
        const format = parts[3];
        const cdnUrl = `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${id}-${dimensions}.${format}`;
        return width ? `${cdnUrl}?w=${width}&auto=format` : cdnUrl;
      }
    }
  }

  if (imageOrRef?.asset?.url) {
    const url = imageOrRef.asset.url;
    return width ? `${url}${url.includes("?") ? "&" : "?"}w=${width}&auto=format` : url;
  }

  const ref = imageOrRef?.asset?._ref || imageOrRef?._ref;
  if (typeof ref === "string" && ref.startsWith("image-")) {
    const parts = ref.split("-");
    if (parts.length >= 4) {
      const id = parts[1];
      const dimensions = parts[2];
      const format = parts[3];
      const cdnUrl = `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${id}-${dimensions}.${format}`;
      return width ? `${cdnUrl}?w=${width}&auto=format` : cdnUrl;
    }
  }

  return "";
}

// Health & Gateway Status
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    service: "Ryujin Wallpapers Secure API Gateway",
    runtime: {
      gatewayActive: true,
      environment: process.env.NODE_ENV || "development"
    }
  });
});

// Secure Sanity Live GROQ Gateway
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
      \"imageUrl\": coalesce(image.asset->url, image),
      \"thumbnailUrl\": coalesce(image.asset->url + \"?w=800&auto=format\", image),
      \"fullResUrl\": coalesce(image.asset->url + \"?w=3840&auto=format\", image),
      image {
        ...,
        asset-> {
          _id,
          url,
          metadata {
            dimensions,
            palette,
            lqip
          }
        }
      },
      description,
      tags,
      featured,
      published,
      stats
    } | order(_createdAt desc)`;

    const url = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(groq)}`;
    
    const response = await fetch(url, {
      headers: {
        "Accept": "application/json"
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: "Sanity query failed", details: errorText });
    }

    const data = await response.json();

    // Ensure all items have complete URLs generated securely on the server
    if (Array.isArray(data?.result)) {
      data.result = data.result.map((doc: any) => {
        const rawImg = doc.image;
        const resolvedImage = doc.imageUrl && doc.imageUrl.startsWith("http") ? doc.imageUrl : resolveSanityAssetUrl(rawImg);
        const resolvedThumb = doc.thumbnailUrl && doc.thumbnailUrl.startsWith("http") ? doc.thumbnailUrl : resolveSanityAssetUrl(rawImg, 800) || resolvedImage;
        const resolvedFull = doc.fullResUrl && doc.fullResUrl.startsWith("http") ? doc.fullResUrl : resolveSanityAssetUrl(rawImg, 3840) || resolvedImage;

        return {
          ...doc,
          imageUrl: resolvedImage,
          thumbnailUrl: resolvedThumb,
          fullResUrl: resolvedFull
        };
      });
    }

    return res.json(data);
  } catch (error: any) {
    console.error("Sanity gateway proxy error:", error);
    return res.status(500).json({ error: "Internal server error connecting to content lake" });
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

