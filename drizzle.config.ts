import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./modules/db/schemas",
  out: "./modules/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
