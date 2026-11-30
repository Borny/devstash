import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations need the direct connection, not the pooled DATABASE_URL.
    // process.env rather than env() so `prisma generate` runs without it.
    url: process.env.DIRECT_URL ?? "",
  },
});
