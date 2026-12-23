// Checks the access rules that need real records. Skipped unless
// TEST_DATABASE_URL names a throwaway Postgres database on this computer that
// already has the schema (prisma db push).
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";

const url = process.env.TEST_DATABASE_URL;
if (url && !["localhost", "127.0.0.1"].includes(new URL(url).hostname)) {
  throw new Error("TEST_DATABASE_URL must be on this computer: these tests change the database");
}
const options = { skip: url ? false : "TEST_DATABASE_URL is not set" };

let prisma;
let server;
let base;
let token;
let people;
let jwt;

const createUser = (userName, userRole, details) =>
  prisma.user.create({ data: { userName, userRole, ...details } });

const call = async (method, path, { auth, body } = {}) => {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(auth && { Authorization: `Bearer ${token(auth)}` }),
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  return { status: response.status, body: await response.json() };
};

// Runs a migration file one statement at a time, as Prisma requires
const runScript = async (name) => {
  const sql = await readFile(new URL(`../migrations/${name}`, import.meta.url), "utf8");
  const statements = sql.replace(/^\s*--.*$/gm, "").match(/\s*DO \$\$[\s\S]*?END \$\$;|[^;]+;/g);
  for (const statement of statements) await prisma.$executeRawUnsafe(statement);
};

before(async () => {
  if (!url) return;
  process.env.DATABASE_URL = url;
  process.env.DIRECT_URL = url;
  process.env.ACCESS_TOKEN_SECRET = "test-access";
  process.env.REFRESH_TOKEN_SECRET = "test-refresh";
  process.env.ACCESS_TOKEN_EXPIRES_IN = "15m";
  process.env.REFRESH_TOKEN_EXPIRES_IN = "7d";
  process.env.PEPPERED_SECRET = "test-pepper";

  ({ prisma } = await import("../src/lib/db.js"));
  const { default: express } = await import("express");
  ({ default: jwt } = await import("jsonwebtoken"));
  const { default: argon2 } = await import("argon2");
  const peppered = createHmac("sha256", "test-pepper").update("secret").digest("hex");
  const passwordHash = await argon2.hash(peppered);
  const { default: mainRoutes } = await import("../src/routes/mainRoutes.js");

  token = ({ id, userRole }) =>
    jwt.sign({ userId: id, role: userRole }, "test-access", { expiresIn: "15m" });

  const app = express();
  app.use(express.json());
  app.use(mainRoutes);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;

  const resident = (isActive) => ({
    passwordHash,
    resident: { create: { currentPoints: 50, totalPoints: 80, isActive } },
  });
  const officer = (email) => ({ passwordHash, officer: { create: { officerEmail: email } } });
  people = {
    resident: await createUser("Access test active", "resident", resident(true)),
    inactive: await createUser("Access test inactive", "resident", resident(false)),
    officer: await createUser("Access test officer", "officer", officer("officer@access.test")),
    admin: await createUser("Access test admin", "admin", officer("admin@access.test")),
    developer: await createUser("Access test developer", "developer", officer("dev@access.test")),
  };
});

after(async () => {
  if (!url) return;
  const userId = { in: Object.values(people ?? {}).map(({ id }) => id) };
  await prisma.resident.deleteMany({ where: { userId } });
  await prisma.officer.deleteMany({ where: { userId } });
  await prisma.user.deleteMany({ where: { id: userId } });
  server.close();
  await prisma.$disconnect();
});

test("ACCESS-2: visitors get only the id and name of active residents", options, async () => {
  const { users } = (await call("GET", "/users")).body.data;
  assert.ok(users.some(({ id }) => id === people.resident.id));
  for (const hidden of [people.inactive, people.officer, people.admin]) {
    assert.ok(!users.some(({ id }) => id === hidden.id), hidden.userName);
  }
  for (const user of users) assert.deepEqual(Object.keys(user).sort(), ["id", "userName"]);
});

test("ACCESS-4: a resident can change only their colour and theme", options, async () => {
  const { id } = people.resident;
  const { status } = await call("PUT", `/users/${id}`, {
    auth: people.resident,
    body: {
      userName: "Renamed",
      resident: {
        wallpaperType: "blue",
        backgroundType: "games",
        isActive: false,
        remarks: "ftr",
        serialNumber: "HACKED",
        currentPoints: 9999,
      },
    },
  });
  assert.equal(status, 200);
  const saved = await prisma.user.findUnique({ where: { id }, include: { resident: true } });
  assert.equal(saved.resident.Wallpaper_Colour, "blue");
  assert.equal(saved.resident.Wallpaper_Theme, "games");
  assert.equal(saved.userName, "Access test active");
  assert.equal(saved.resident.isActive, true);
  assert.equal(saved.resident.remarks, null);
  assert.equal(saved.resident.serialNumber, null);
  assert.equal(saved.resident.currentPoints, 50);
});

test("ACCESS-5: officers and admins can edit a resident", options, async () => {
  for (const staff of [people.officer, people.admin]) {
    const body = { resident: { remarks: staff.userRole === "officer" ? "ftr" : "discharged" } };
    const { status } = await call("PUT", `/users/${people.inactive.id}`, { auth: staff, body });
    assert.equal(status, 200, staff.userRole);
    const saved = await prisma.resident.findUnique({ where: { userId: people.inactive.id } });
    assert.equal(saved.remarks, body.resident.remarks);
  }
});

test("ACCESS-6: only an admin can change or delete someone else's staff account", options, async () => {
  const change = (auth, target, userName) =>
    call("PUT", `/users/${target.id}`, { auth, body: { userName } });
  assert.equal((await change(people.officer, people.admin, "Taken over")).status, 403);
  assert.equal((await call("DELETE", `/users/${people.admin.id}`, { auth: people.officer })).status, 403);
  const admin = await prisma.user.findUnique({ where: { id: people.admin.id } });
  assert.equal(admin.userName, "Access test admin");

  assert.equal((await change(people.officer, people.officer, "Own name")).status, 200);
  assert.equal((await change(people.admin, people.officer, "Changed by admin")).status, 200);
});

test("ACCESS-7: reduce_staff_roles.sql turns retired roles into admins", options, async () => {
  await runScript("reduce_staff_roles.sql");
  await runScript("reduce_staff_roles.sql");
  const roleOf = async ({ id }) => (await prisma.user.findUnique({ where: { id } })).userRole;
  assert.equal(await roleOf(people.developer), "admin");
  assert.equal(await roleOf(people.officer), "officer");
  assert.equal(await roleOf(people.resident), "resident");
});

test("ACCESS-8: a resident's sign-in lasts five minutes and cannot be renewed", options, async () => {
  const signIn = await call("POST", "/authentication/login/resident", {
    body: { userId: people.resident.id, password: "secret" },
  });
  assert.equal(signIn.status, 200);
  const { iat, exp } = jwt.decode(signIn.body.accessToken);
  assert.equal(exp - iat, 5 * 60);
  assert.equal(signIn.body.refreshToken, undefined);

  // One issued before this rule is refused too
  const refreshToken = jwt.sign({ userId: people.resident.id }, "test-refresh", { expiresIn: "7d" });
  const renewal = await call("POST", "/authentication/refresh", { body: { refreshToken } });
  assert.equal(renewal.status, 403);
});

test("ACCESS-9: staff can renew their sign-in for up to 7 days", options, async () => {
  const signIn = await call("POST", "/authentication/login/officer", {
    body: { officerEmail: "officer@access.test", password: "secret" },
  });
  assert.equal(signIn.status, 200);
  const { iat, exp } = jwt.decode(signIn.body.refreshToken);
  assert.equal(exp - iat, 7 * 24 * 60 * 60);
  const renewal = await call("POST", "/authentication/refresh", {
    body: { refreshToken: signIn.body.refreshToken },
  });
  assert.equal(renewal.status, 200);
  assert.equal(jwt.decode(renewal.body.accessToken).role, "officer");
});

test("ACCESS-12: after lock_database.sql the public key reaches no table", options, async () => {
  const tables = (
    await prisma.$queryRawUnsafe(`SELECT tablename::text AS name FROM pg_tables WHERE schemaname = 'public'`)
  ).map(({ name }) => name);

  // Supabase runs requests made with the public key as the role "anon"
  const asPublicKey = (sql) =>
    prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET LOCAL ROLE anon");
      return tx.$queryRawUnsafe(sql);
    });
  await prisma.$executeRawUnsafe(`DO $$ BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
      CREATE ROLE anon NOLOGIN;
      GRANT anon TO CURRENT_USER;
    END IF;
  END $$`);

  await runScript("unlock_database.sql"); // the same grants as a new Supabase project
  const names = 'SELECT "User_Name" FROM "MWH_User"';
  assert.ok((await asPublicKey(names)).length > 0, "open before the lock");

  try {
    await runScript("lock_database.sql");
    await runScript("lock_database.sql");
    for (const table of tables) {
      await assert.rejects(asPublicKey(`SELECT 1 FROM "${table}"`), /permission denied/, table);
    }
    // The second layer: even a role that is given access again sees no rows
    await prisma.$executeRawUnsafe('GRANT USAGE ON SCHEMA public TO anon');
    await prisma.$executeRawUnsafe('GRANT SELECT ON "MWH_User" TO anon');
    assert.deepEqual(await asPublicKey(names), []);
    await prisma.$executeRawUnsafe('REVOKE SELECT ON "MWH_User" FROM anon');

    // A table added later is closed too
    await prisma.$executeRawUnsafe('CREATE TABLE "Access_Test" (id int)');
    await assert.rejects(asPublicKey('SELECT 1 FROM "Access_Test"'), /permission denied/);
    await prisma.$executeRawUnsafe('DROP TABLE "Access_Test"');

    // The server still works
    assert.equal((await call("GET", "/users", { auth: people.admin })).status, 200);
    const body = { userName: "Still editable" };
    assert.equal((await call("PUT", `/users/${people.officer.id}`, { auth: people.admin, body })).status, 200);
  } finally {
    await prisma.$executeRawUnsafe('DROP TABLE IF EXISTS "Access_Test"');
  }
});
