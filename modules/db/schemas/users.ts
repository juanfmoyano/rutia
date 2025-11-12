import {
  boolean,
  pgTable,
  primaryKey,
  text,
  unique,
} from "drizzle-orm/pg-core";
import { timestamps } from "@/modules/db/utils/timestamps";

export const usersTable = pgTable(
  "users",
  {
    id: text("id").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    ...timestamps(),
  },
  (table) => [primaryKey({ columns: [table.id] }), unique().on(table.email)],
);
