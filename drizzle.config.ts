import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./modules/db/schemas",
  out: "./modules/db/migrations",
  dbCredentials: {
    // biome-ignore lint/style/noNonNullAssertion: <Cant use env service here>
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
});
