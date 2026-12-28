const SANITY_PROJECT_ID_PATTERN = /^[a-z0-9-]+$/i;
const SANITY_DATASET_PATTERN = /^[a-z0-9_-]+$/i;
const SANITY_API_VERSION_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const CANONICAL_WALLPAPERS_GROQ = `*[_type == "wallpaper" && (!defined(published) || published == true) && (!defined(mediaType) || mediaType == "image")] {
  _id,
  _type,
  _createdAt,
  title,
  slug,
  game,
  character,
  category,
  "assetBaseUrl": image.asset->url,
  "metadata": image.asset->metadata {
    dimensions {
      width,
      height,
      aspectRatio
    },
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

type VariantWidth = 640 | 1280 | 1920 | 2560;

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

function buildResponsiveVariantUrl(
  rawUrl: unknown,
  width: VariantWidth,
  quality: number
): string {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return "";
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" || parsed.hostname !== "cdn.sanity.io") {
      return "";
    }
    parsed.search = "";
    parsed.searchParams.set("w", String(width));
    parsed.searchParams.set("q", String(quality));
    parsed.searchParams.set("auto", "format");
    parsed.searchParams.set("fit", "max");
    return parsed.toString();
  } catch {
    return "";
  }
}

function normalizeDimensions(rawDimensions: any) {
  const width =
    typeof rawDimensions?.width === "number" && rawDimensions.width > 0
      ? Math.round(rawDimensions.width)
      : undefined;
  const height =
    typeof rawDimensions?.height === "number" && rawDimensions.height > 0
      ? Math.round(rawDimensions.height)
      : undefined;

  if (!width || !height) return undefined;

  const aspectRatio =
    typeof rawDimensions?.aspectRatio === "number" && rawDimensions.aspectRatio > 0
      ? Number(rawDimensions.aspectRatio.toFixed(4))
      : Number((width / height).toFixed(4));

  return { width, height, aspectRatio };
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
            const baseAssetUrl = doc?.assetBaseUrl;
            const dimensions = normalizeDimensions(doc?.metadata?.dimensions);
            const originalWidth = dimensions?.width;

            // Keep raw full-res assetBaseUrl strictly server-side; emit only fit=max bounded variants.
            const w640 = buildResponsiveVariantUrl(baseAssetUrl, 640, 75);
            const w1280 = buildResponsiveVariantUrl(baseAssetUrl, 1280, 80);
            const w1920 = buildResponsiveVariantUrl(baseAssetUrl, 1920, 80);
            const include2560 = typeof originalWidth === "number" && originalWidth >= 2560;
            const w2560 = include2560
              ? buildResponsiveVariantUrl(baseAssetUrl, 2560, 82)
              : undefined;

            if (!w640 || !w1280 || !w1920) return null;

            const variants: Record<string, string> = {
              w640,
              w1280,
            };
            if (!originalWidth || originalWidth > 1280) {
              variants.w1920 = w1920;
            }
            if (w2560) {
              variants.w2560 = w2560;
            }

            const heroUrl = !originalWidth || originalWidth > 1280 ? w1920 : w1280;

            return {
              _id: doc._id,
              _type: doc._type,
              _createdAt: doc._createdAt,
              title: doc.title,
              slug: doc.slug,
              game: doc.game,
              character: doc.character,
              category: doc.category,
              thumbnailUrl: w640,
              previewUrl: w1280,
              heroUrl,
              variants,
              metadata: {
                dimensions,
                palette: doc?.metadata?.palette || undefined,
                lqip:
                  typeof doc?.metadata?.lqip === "string" && doc.metadata.lqip.length > 0
                    ? doc.metadata.lqip
                    : undefined,
              },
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
