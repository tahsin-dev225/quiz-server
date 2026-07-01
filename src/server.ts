import app from "./app";
import { Request, Response } from "express";
import { envVar } from "./app/config/env";

// For Vercel serverless deployment
export default async function handler(req: Request, res: Response) {
  await app(req, res);
}

// For local development & Render
const bootstrap = async () => {
  try {
    const PORT = envVar.PORT || "10000";
    app.listen(PORT, () => {
      console.log(`Server is running on PORT ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
  }
};

bootstrap();
