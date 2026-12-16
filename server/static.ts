import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // This portfolio is a single-page site. Keep the root available while
  // returning a real, themed 404 for unknown routes.
  app.use("/{*path}", (req, res) => {
    if (req.path === "/") {
      return res.sendFile(path.resolve(distPath, "index.html"));
    }
    return res.status(404).sendFile(path.resolve(distPath, "404.html"));
  });
}
