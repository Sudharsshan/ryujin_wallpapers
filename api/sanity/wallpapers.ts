const SANITY_PROJECT_ID_PATTERN = /^[a-z0-9-]+$/i;
const SANITY_DATASET_PATTERN = /^[a-z0-9_-]+$/i;
const SANITY_API_VERSION_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const CANONICAL_WALLPAPERS_GROQ = `*[_type == "wallpaper" && (!defined(published) || published == true)] {
  _id,
  _type,
  _createdAt,
  title,
  slug,
  game,
  character,
  category,
  "thumbnailUrl": image.asset->url + "?w=640&q=75&auto=format",
  "previewUrl": image.asset->url + "?w=1280&q=80&auto=format",
  "metadata": image.asset->metadata {
    dimensions,
    palette,
    lqip
  },
  description,
  tags,
  featured,
  published,
  stats
} | order(_createdAt desc)`;

interface ServerlessRequest {
  method?: string;
}

interface ServerlessResponse {
  setHeader: (name: string, value: string) => unknown;
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => unknown;
}

function getSanityConfig() {
  const projectId = (process.env.SANITY_PROJECT_ID || "qpxp9bet").trim();
  const dataset = (process.env.SANITY_DATASET || "production").trim();
  const apiVersion = (process.env.SANITY_API_VERSION || "2023-08-01").trim();

  if (
    !SANITY_PROJECT_ID_PATTERN.test(projectId) ||
    !SANITY_DATASET_PATTERN.test(dataset) ||
    !SANITY_API_VERSION_PATTERN.test(apiVersion)
  ) {
    return null;
  }

  return { projectId, dataset, apiVersion };
}

function buildCompressedUrl(
  rawUrl: unknown,
  width: 640 | 1280,
  quality: 75 | 80
): string {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return "";
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" || parsed.hostname !== "cdn.sanity.io") {
      return "";
    }
    parsed.searchParams.set("w", String(width));
    parsed.searchParams.set("q", String(quality));
    parsed.searchParams.set("auto", "format");
    return parsed.toString();
  } catch {
    return "";
  }
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const config = getSanityConfig();
  if (!config) {
    return res.status(500).json({ error: "Service unavailable" });
  }

  try {
    const upstreamUrl = new URL(
      `/v${config.apiVersion}/data/query/${encodeURIComponent(config.dataset)}`,
      `https://${config.projectId}.apicdn.sanity.io`
    );
    upstreamUrl.searchParams.set("query", CANONICAL_WALLPAPERS_GROQ);

    const response = await fetch(upstreamUrl.toString(), {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return res.status(502).json({ error: "Unable to load wallpapers" });
    }

    const data = (await response.json()) as { result?: unknown };
    const result = Array.isArray(data?.result)
      ? data.result
          .map((doc: any) => {
            const thumbnailUrl = buildCompressedUrl(doc?.thumbnailUrl, 640, 75);
            const previewUrl = buildCompressedUrl(doc?.previewUrl, 1280, 80);
            if (!thumbnailUrl || !previewUrl) return null;

            return {
              _id: doc._id,
              _type: doc._type,
              _createdAt: doc._createdAt,
              title: doc.title,
              slug: doc.slug,
              game: doc.game,
              character: doc.character,
              category: doc.category,
              thumbnailUrl,
              previewUrl,
              metadata: doc.metadata
                ? {
                    dimensions: doc.metadata.dimensions,
                    palette: doc.metadata.palette,
                    lqip: doc.metadata.lqip,
                  }
                : undefined,
              description: doc.description,
              tags: doc.tags,
              featured: doc.featured,
              published: doc.published,
              stats: doc.stats,
            };
          })
          .filter(Boolean)
      : [];

    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ result });
  } catch (error) {
    console.error("Wallpapers endpoint error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
