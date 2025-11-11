import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { envService, EnvVarName } from "@/modules/core/env-service";

const sql = neon(envService.get(EnvVarName.DATABASE_URL));

export const db = drizzle(sql);
