import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schemas";

export type Database = PostgresJsDatabase<typeof schema>;

// biome-ignore lint/style/noNonNullAssertion: <Should be loaded instantly because BetterAuth reads from it>
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client, { schema });

export class DBService {
  private static _instance: DBService;

  private constructor() {}

  static get instance(): DBService {
    if (!DBService._instance) {
      DBService._instance = new DBService();
    }
    return DBService._instance;
  }

  get db(): Database {
    return db;
  }
}
