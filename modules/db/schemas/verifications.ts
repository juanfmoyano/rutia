import { pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { timestamps } from "@/modules/db/utils/timestamps";

export const verificationsTable = pgTable(
  "verifications",
  {
    id: text("id").notNull(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    ...timestamps(),
  },
  (table) => [primaryKey({ columns: [table.id] })],
);
