import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "bun prisma/seed.ts",
  },
  // Read loosely so `prisma generate` (postinstall) works without a database.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
