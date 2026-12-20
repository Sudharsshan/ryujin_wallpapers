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
  "imageUrl": coalesce(image.asset->url, image),
  "thumbnailUrl": coalesce(image.asset->url + "?w=800&auto=format", image),
  "fullResUrl": coalesce(image.asset->url + "?w=3840&auto=format", image),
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

function resolveSanityAssetUrl(
  imageOrRef: any,
  projectId: string,
  dataset: string,
  width?: number
): string {
  if (!imageOrRef) return "";

  const appendWidth = (url: string) =>
    width ? `${url}${url.includes("?") ? "&" : "?"}w=${width}&auto=format` : url;

  if (typeof imageOrRef === "string") {
    if (imageOrRef.startsWith("https://") || imageOrRef.startsWith("http://")) {
      return appendWidth(imageOrRef);
    }
    if (imageOrRef.startsWith("image-")) {
      const parts = imageOrRef.split("-");
      if (parts.length >= 4) {
        const [, id, dimensions, format] = parts;
        const cdnUrl = `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${dimensions}.${format}`;
        return appendWidth(cdnUrl);
      }
    }
  }

  if (typeof imageOrRef?.asset?.url === "string") {
    return appendWidth(imageOrRef.asset.url);
  }

  const ref = imageOrRef?.asset?._ref || imageOrRef?._ref;
  if (typeof ref === "string" && ref.startsWith("image-")) {
    const parts = ref.split("-");
    if (parts.length >= 4) {
      const [, id, dimensions, format] = parts;
      const cdnUrl = `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${dimensions}.${format}`;
      return appendWidth(cdnUrl);
    }
  }

  return "";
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
    return res.status(500).json({ error: "Invalid server content lake configuration" });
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
      return res.status(502).json({ error: "Unable to reach wallpaper content lake" });
    }

    const data = (await response.json()) as { result?: unknown };
    const result = Array.isArray(data?.result)
      ? data.result.map((doc: any) => {
          const rawImg = doc?.image;
          const resolvedImage =
            typeof doc?.imageUrl === "string" && doc.imageUrl.startsWith("http")
              ? doc.imageUrl
              : resolveSanityAssetUrl(rawImg, config.projectId, config.dataset);
          const resolvedThumb =
            typeof doc?.thumbnailUrl === "string" && doc.thumbnailUrl.startsWith("http")
              ? doc.thumbnailUrl
              : resolveSanityAssetUrl(rawImg, config.projectId, config.dataset, 800) ||
                resolvedImage;
          const resolvedFull =
            typeof doc?.fullResUrl === "string" && doc.fullResUrl.startsWith("http")
              ? doc.fullResUrl
              : resolveSanityAssetUrl(rawImg, config.projectId, config.dataset, 3840) ||
                resolvedImage;

          return {
            ...doc,
            imageUrl: resolvedImage,
            thumbnailUrl: resolvedThumb,
            fullResUrl: resolvedFull,
          };
        })
      : [];

    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ result });
  } catch (error) {
    console.error("Sanity gateway proxy error:", error);
    return res.status(500).json({ error: "Internal server error connecting to content lake" });
  }
}
