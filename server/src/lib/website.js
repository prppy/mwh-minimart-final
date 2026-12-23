// Serves the built website from the same address as the API. Set WEBSITE_DIR to
// the folder that `pnpm build:web` makes. Without it, only the API is served,
// as in development.
import path from "node:path";
import express from "express";

const websiteDir = process.env.WEBSITE_DIR && path.resolve(process.env.WEBSITE_DIR);

export const serveWebsite = (app) => {
  if (!websiteDir) return;
  app.use(express.static(websiteDir, { extensions: ["html"], redirect: false }));
};

/** Pages without a file of their own, such as /catalogue/12, start from the home page */
export const websiteFallback = (app) => {
  if (!websiteDir) return;
  app.get(/^\/(?!api\/|uploads\/)/, (req, res, next) => {
    if (path.extname(req.path)) return next(); // a missing file, not a page
    res.sendFile(path.join(websiteDir, "index.html"));
  });
};
