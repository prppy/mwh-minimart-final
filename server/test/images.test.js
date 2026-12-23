// Checks picture uploads. No database is needed.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

process.env.ACCESS_TOKEN_SECRET = "test-access";
process.env.DATABASE_URL = "postgresql://unused:unused@127.0.0.1:1/unused";

const { default: express } = await import("express");
const { default: jwt } = await import("jsonwebtoken");
const { default: sharp } = await import("sharp");
const { default: imageRoutes } = await import("../src/routes/imageRoutes.js");

const startDir = process.cwd();
let folder;
let server;

before(async () => {
  folder = await mkdtemp(path.join(tmpdir(), "images-"));
  process.chdir(folder); // uploads/ is relative to where the server runs
  server = express().use(imageRoutes).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
});

after(async () => {
  server.close();
  process.chdir(startDir);
  await rm(folder, { recursive: true });
});

const send = async (content) => {
  const form = new FormData();
  if (content) form.append("image", new Blob([content]), "photo.html");
  const token = jwt.sign({ userId: 7, role: "officer" }, "test-access");
  const response = await fetch(`http://127.0.0.1:${server.address().port}/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return { status: response.status, body: await response.json() };
};

test("PRODUCT-7: a picture is stored as a WebP of at most 1200 pixels", async () => {
  const photo = await sharp({
    create: { width: 3000, height: 1500, channels: 3, background: "red" },
  }).jpeg().toBuffer();
  const { status, body } = await send(photo);
  assert.equal(status, 201);
  assert.match(body.data.imageUrl, /^\/uploads\/picture-[\w-]+\.webp$/);
  const stored = await sharp(await readFile(path.join(folder, body.data.imageUrl))).metadata();
  assert.deepEqual([stored.format, stored.width, stored.height], ["webp", 1200, 600]);
});

test("PRODUCT-7: anything that is not a picture is refused", async () => {
  assert.equal((await send("<script>alert(1)</script>")).status, 400);
  assert.equal((await send()).status, 400);
});

test("PRODUCT-7: a picture over 10 MB is refused", async () => {
  assert.equal((await send(Buffer.alloc(10 * 1024 * 1024 + 1))).status, 400);
});
