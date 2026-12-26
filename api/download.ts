import { createHash } from "node:crypto";

const SANITY_PROJECT_ID_PATTERN = /^[a-z0-9-]+$/i;
const SANITY_DATASET_PATTERN = /^[a-z0-9_-]+$/i;
const SANITY_API_VERSION_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DOCUMENT_ID_PATTERN = /^[a-zA-Z0-9._-]{1,128}$/;

const DAILY_DOWNLOAD_LIMIT = 15;
const RATE_LIMIT_ERROR_MESSAGE =
  "Daily download limit reached (15/day). Please try again tomorrow.";

const SINGLE_WALLPAPER_GROQ = `*[_type == "wallpaper" && _id == $id && (!defined(published) || published == true)][0] {
  "assetUrl": image.asset->url,
  title
}`;

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

interface ServerlessRequest {
  method?: string;
  url?: string;
  query?: Record<string, unknown>;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface ServerlessResponse {
  statusCode?: number;
  setHeader: (name: string, value: string) => unknown;
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => unknown;
  write?: (chunk: Uint8Array) => unknown;
  end?: (chunk?: Uint8Array | string) => unknown;
  send?: (body: Buffer | string) => unknown;
}

// In-memory fallback store used when Upstash Redis env vars are not configured (e.g., local dev).
const memoryRateLimitStore = new Map<string, { count: number; expiresAt: number }>();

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

function getDocumentId(req: ServerlessRequest): string | null {
  let rawId: string | undefined;

  if (typeof req.query?.id === "string") {
    rawId = req.query.id;
  } else if (Array.isArray(req.query?.id) && typeof req.query.id[0] === "string") {
    rawId = req.query.id[0];
  } else if (typeof req.url === "string") {
    try {
      rawId = new URL(req.url, "http://localhost").searchParams.get("id") || undefined;
    } catch {
      return null;
    }
  }

  if (!rawId) return null;
  const trimmed = rawId.trim();
  return DOCUMENT_ID_PATTERN.test(trimmed) ? trimmed : null;
}

function getClientIp(req: ServerlessRequest): string {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  if (Array.isArray(forwarded) && typeof forwarded[0] === "string" && forwarded[0].trim()) {
    return forwarded[0].split(",")[0].trim();
  }

  const realIp = req.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }

  return req.socket?.remoteAddress || "unknown";
}

function getSecondsUntilNextUtcDay(now: Date): number {
  const nextUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  );
  return Math.max(60, Math.ceil((nextUtcMidnight - now.getTime()) / 1000));
}

async function consumeDailyDownloadQuota(
  clientIp: string
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const now = new Date();
  const utcDay = now.toISOString().slice(0, 10);
  const retryAfterSeconds = getSecondsUntilNextUtcDay(now);
  const hashedIp = createHash("sha256").update(clientIp).digest("hex").slice(0, 32);
  const key = `ryujin:dl:${utcDay}:${hashedIp}`;

  const redisUrl = (process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
  const redisToken = (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();

  if (redisUrl && redisToken) {
    if (!redisUrl.startsWith("https://")) {
      throw new Error("Invalid Upstash Redis REST URL configuration");
    }

    const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["TTL", key],
      ]),
    });

    if (!pipelineRes.ok) {
      throw new Error(`Upstash Redis error: ${pipelineRes.status}`);
    }

    const pipelineData = (await pipelineRes.json()) as Array<{ result?: number }>;
    const count = Number(pipelineData?.[0]?.result ?? 0);
    const ttl = Number(pipelineData?.[1]?.result ?? -1);

    if (ttl < 0) {
      await fetch(`${redisUrl}/expire/${encodeURIComponent(key)}/${retryAfterSeconds}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
        },
      });
    }

    return {
      allowed: count <= DAILY_DOWNLOAD_LIMIT,
      remaining: Math.max(0, DAILY_DOWNLOAD_LIMIT - count),
      retryAfterSeconds,
    };
  }

  // Local development fallback using an in-memory Map
  const nowMs = now.getTime();
  if (memoryRateLimitStore.size > 1000) {
    for (const [entryKey, entry] of memoryRateLimitStore.entries()) {
      if (nowMs >= entry.expiresAt) {
        memoryRateLimitStore.delete(entryKey);
      }
    }
  }

  const existing = memoryRateLimitStore.get(key);
  if (!existing || nowMs >= existing.expiresAt) {
    memoryRateLimitStore.set(key, {
      count: 1,
      expiresAt: nowMs + retryAfterSeconds * 1000,
    });
    return {
      allowed: true,
      remaining: DAILY_DOWNLOAD_LIMIT - 1,
      retryAfterSeconds,
    };
  }

  const nextCount = existing.count + 1;
  existing.count = nextCount;
  memoryRateLimitStore.set(key, existing);

  return {
    allowed: nextCount <= DAILY_DOWNLOAD_LIMIT,
    remaining: Math.max(0, DAILY_DOWNLOAD_LIMIT - nextCount),
    retryAfterSeconds,
  };
}

function slugifyTitle(title: unknown): string {
  if (typeof title !== "string") return "ryujin";
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "ryujin";
}

function resolveFileExtension(contentType: string, assetUrl: string): string {
  const cleanMime = contentType.split(";")[0].trim().toLowerCase();
  if (MIME_TO_EXT[cleanMime]) return MIME_TO_EXT[cleanMime];

  try {
    const pathname = new URL(assetUrl).pathname;
    const match = pathname.match(/\.([a-z0-9]{2,5})$/i);
    const ext = match?.[1]?.toLowerCase();
    if (ext && ["jpg", "jpeg", "png", "webp", "avif", "gif"].includes(ext)) {
      return ext === "jpeg" ? "jpg" : ext;
    }
  } catch {
    // Ignore parse errors and use default
  }

  return "jpg";
}

function isAllowedSanityAssetUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== "string") return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" && parsed.hostname === "cdn.sanity.io";
  } catch {
    return false;
  }
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method && req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const documentId = getDocumentId(req);
  if (!documentId) {
    return res.status(400).json({ error: "Invalid wallpaper id" });
  }

  const config = getSanityConfig();
  if (!config) {
    return res.status(500).json({ error: "Service unavailable" });
  }

  try {
    // 1. Look up the single wallpaper's raw full-res URL and title server-side.
    const lookupUrl = new URL(
      `/v${config.apiVersion}/data/query/${encodeURIComponent(config.dataset)}`,
      `https://${config.projectId}.apicdn.sanity.io`
    );
    lookupUrl.searchParams.set("query", SINGLE_WALLPAPER_GROQ);
    lookupUrl.searchParams.set("$id", JSON.stringify(documentId));

    const lookupRes = await fetch(lookupUrl.toString(), {
      headers: { Accept: "application/json" },
    });

    if (!lookupRes.ok) {
      return res.status(502).json({ error: "Unable to load wallpaper" });
    }

    const lookupData = (await lookupRes.json()) as {
      result?: { assetUrl?: unknown; title?: unknown } | null;
    };
    const doc = lookupData?.result;

    if (!doc || !isAllowedSanityAssetUrl(doc.assetUrl)) {
      return res.status(404).json({ error: "Wallpaper not found" });
    }

    // 2. Enforce daily IP rate limit (15 downloads / UTC day).
    const clientIp = getClientIp(req);
    const quota = await consumeDailyDownloadQuota(clientIp);
    res.setHeader("X-RateLimit-Limit", String(DAILY_DOWNLOAD_LIMIT));
    res.setHeader("X-RateLimit-Remaining", String(quota.remaining));

    if (!quota.allowed) {
      res.setHeader("Retry-After", String(quota.retryAfterSeconds));
      return res.status(429).json({ error: RATE_LIMIT_ERROR_MESSAGE });
    }

    // 3. Future Cloudflare R2 drop-in replacement:
    // Replace the Sanity byte-stream fetch below with a short-lived presigned R2 GET URL
    // redirect (e.g., `res.setHeader("Location", presignedUrl); return res.status(302).end();`)
    // once full-resolution assets are migrated from Sanity CDN to Cloudflare R2.
    const imageRes = await fetch(doc.assetUrl);
    if (!imageRes.ok) {
      return res.status(502).json({ error: "Unable to download wallpaper" });
    }

    const contentType = imageRes.headers.get("content-type") || "image/jpeg";
    const safeSlug = slugifyTitle(doc.title);
    const ext = resolveFileExtension(contentType, doc.assetUrl);

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeSlug}-wallpaper.${ext}"`
    );
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (imageRes.body && typeof res.write === "function" && typeof res.end === "function") {
      res.statusCode = 200;
      const reader = imageRes.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            res.write(value);
          }
        }
      } finally {
        res.end();
      }
      return;
    }

    const arrayBuffer = await imageRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (typeof res.send === "function") {
      return res.status(200).send(buffer);
    }
    if (typeof res.end === "function") {
      res.statusCode = 200;
      return res.end(buffer);
    }
    return res.status(500).json({ error: "Unable to stream wallpaper" });
  } catch (error) {
    console.error("Download proxy error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
