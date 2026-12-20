interface ServerlessRequest {
  method?: string;
}

interface ServerlessResponse {
  setHeader: (name: string, value: string) => unknown;
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => unknown;
}

export default function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
) {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }

  return res.status(200).json({
    status: "ok",
    service: "Ryujin Wallpapers Secure API Gateway",
    runtime: {
      gatewayActive: true,
      environment: process.env.NODE_ENV || "development",
    },
  });
}
