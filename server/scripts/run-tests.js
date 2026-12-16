import { spawnSync } from "node:child_process";

import { readFileSync } from "node:fs";

import { parseEnv } from "node:util";

import { resolve } from "node:path";

const testEnv = parseEnv(readFileSync(resolve(".env.test"), "utf8"));

if (!testEnv.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from .env.test.");
}

const database = new URL(testEnv.DATABASE_URL);

if (testEnv.NODE_ENV !== "test" || database.pathname !== "/sweety_test_db") {
  throw new Error("Tests must run against sweety_test_db.");
}

const environment = {
  ...process.env,
  ...testEnv,
};

const execute = (args) => {
  const result = spawnSync(process.execPath, args, {
    stdio: "inherit",
    env: environment,
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
};

// Apply migrations to the test database
console.log("Preparing test database...");

execute([
  "node_modules/prisma/build/index.js",
  "migrate",
  "deploy",
  "--config",
  "prisma7.config.ts",
]);

// Run Jest
console.log("Running backend tests...");

execute([
  "--experimental-vm-modules",
  "node_modules/jest/bin/jest.js",
  "--runInBand",
  ...process.argv.slice(2),
]);
