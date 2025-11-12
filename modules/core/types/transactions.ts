import type { Database } from "@/modules/db/service";

export type Transaction = Database;
export type WithTx<T> = T & { tx?: Transaction };
