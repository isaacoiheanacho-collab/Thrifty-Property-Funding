import "dotenv/config";
import path from "node:path";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? "127.0.0.1";
const publicDirectory = path.resolve(__dirname, "../../frontend/public");

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "https://images.unsplash.com"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: process.env.NODE_ENV === "production" ? [] : null
    }
  }
}));
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    service: "thrifty-property-funding-api",
    version: "0.1.0",
    timestamp: new Date().toISOString()
  });
});

app.use(express.static(publicDirectory, {
  index: "index.html",
  extensions: ["html"]
}));

app.use((req: Request, res: Response) => {
  if (req.path.startsWith("/api/")) {
    res.status(404).json({ error: "API route not found" });
    return;
  }
  res.status(404).sendFile(path.join(publicDirectory, "index.html"));
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled request error", error);
  res.status(500).json({ error: "An unexpected server error occurred" });
});

app.listen(port, host, () => {
  console.log(`Thrifty Property Funding API listening on http://${host}:${port}`);
});
