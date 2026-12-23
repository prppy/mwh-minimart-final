// Checks who the API lets in, for every route the app registers.
// Refusals happen before any query, so no database is needed.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";

process.env.ACCESS_TOKEN_SECRET = "test-access";
process.env.REFRESH_TOKEN_SECRET = "test-refresh";
process.env.ACCESS_TOKEN_EXPIRES_IN = "15m";
process.env.REFRESH_TOKEN_EXPIRES_IN = "7d";
process.env.DATABASE_URL = "postgresql://unused:unused@127.0.0.1:1/unused";

const { default: express } = await import("express");
const { default: jwt } = await import("jsonwebtoken");
const { default: mainRoutes } = await import("../src/routes/mainRoutes.js");
const { normalizeRole } = await import("../src/lib/roles.js");

// Reachable without signing in. Adding a route here makes it public.
const PUBLIC = [
  "POST /authentication/login/resident",
  "POST /authentication/login/officer",
  "POST /authentication/refresh",
  "GET /users", // names only, see below
  "GET /products",
  "GET /products/category/:categoryId",
  "GET /products/:id",
  "GET /categories",
  "GET /taskCategories",
  "GET /taskCategories/:id",
  "GET /tasks",
  "GET /tasks/category/:categoryId",
  "GET /tasks/:id",
  "GET /leaderboard/month",
  "POST /feedback/rate-us",
  "POST /feedback/product-request",
  "GET /screensaver-images",
  "GET /settings",
];

// Residents may call these for themselves (id 7 in these tests)
const RESIDENT = [
  "GET /users/:id",
  "PUT /users/:id",
  "GET /orders/my",
  "POST /transactions/redemption",
  "GET /transactions/user/:userId",
  "GET /transactions/user/:userId/summary",
  "GET /leaderboard/user/:userId/position",
  "GET /leaderboard/user/:userId/profile",
];

const ADMIN = [
  "POST /authentication/register/officer",
  "POST /authentication/register/admin",
];

const routes = mainRoutes.stack.flatMap((mount) => {
  const prefix = mount.regexp.source.match(/^\^\\\/([\w-]+)/)[1];
  return mount.handle.stack
    .filter((layer) => layer.route)
    .flatMap(({ route }) =>
      Object.keys(route.methods).map(
        (method) => `${method.toUpperCase()} /${prefix}${route.path === "/" ? "" : route.path}`
      )
    );
});

let server;
let base;
before(async () => {
  const app = express();
  app.use(express.json());
  app.use(mainRoutes);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const token = (role, userId = 7, options = { expiresIn: "15m" }) =>
  jwt.sign({ userId, role }, "test-access", options);

const call = (route, { auth, id = "8", body = {} } = {}) => {
  const [method, path] = route.split(" ");
  return fetch(base + path.replace(/:\w+/g, id), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(auth && { Authorization: `Bearer ${auth}` }),
    },
    ...(method !== "GET" && { body: JSON.stringify(body) }),
  });
};

test("the lists above name real routes", () => {
  for (const route of [...PUBLIC, ...RESIDENT, ...ADMIN]) {
    assert.ok(routes.includes(route), route);
  }
});

test("ACCESS-1: visitors are refused on every route that is not public", async () => {
  for (const route of routes.filter((r) => !PUBLIC.includes(r))) {
    assert.equal((await call(route)).status, 403, route);
  }
});

test("ACCESS-1: residents are refused on staff routes", async () => {
  const auth = token("resident");
  for (const route of routes.filter((r) => !PUBLIC.includes(r) && !RESIDENT.includes(r))) {
    assert.equal((await call(route, { auth })).status, 403, route);
  }
});

test("ACCESS-3: residents are refused on another resident's records", async () => {
  const auth = token("resident");
  for (const route of RESIDENT.filter((r) => r.includes(":"))) {
    assert.equal((await call(route, { auth, id: "8" })).status, 403, route);
  }
  const body = { userId: 8, products: [{ id: 1, quantity: 1 }] };
  assert.equal((await call("POST /transactions/redemption", { auth, body })).status, 403);
  assert.equal((await call("GET /users", { auth })).status, 403);
});

test("ACCESS-6: officers cannot create staff accounts", async () => {
  for (const route of ADMIN) {
    assert.equal((await call(route, { auth: token("officer") })).status, 403, route);
  }
});

test("ACCESS-5: officers and admins get past the check on staff routes", async () => {
  // An empty body fails validation with 400, which is after the access check
  for (const role of ["officer", "admin"]) {
    const response = await call("POST /transactions/completion", { auth: token(role) });
    assert.equal(response.status, 400, role);
  }
  assert.equal((await call(ADMIN[0], { auth: token("admin") })).status, 400);
});

test("ACCESS-7: retired staff roles count as admin", () => {
  assert.equal(normalizeRole("developer"), "admin");
  assert.equal(normalizeRole("superadmin"), "admin");
  assert.equal(normalizeRole("officer"), "officer");
  assert.equal(normalizeRole("resident"), "resident");
});

test("ACCESS-9: expired tokens get 401 so the app renews them, even on GET /users", async () => {
  const auth = token("officer", 7, { expiresIn: -10 });
  for (const route of ["GET /users", "GET /orders", "GET /admin/metrics"]) {
    assert.equal((await call(route, { auth })).status, 401, route);
  }
});

test("ACCESS-1: a refresh token cannot be used as an access token", async () => {
  const auth = jwt.sign({ userId: 7 }, "test-refresh");
  assert.equal((await call("GET /orders/my", { auth })).status, 403);
});
