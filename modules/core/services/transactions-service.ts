import type { Transaction } from "@/modules/core/types/transactions";
import { DBService } from "@/modules/db/service";

class TransactionsService {
  async execute<T>(callback: (tx: Transaction) => Promise<T>): Promise<T> {
    return DBService.instance.db.transaction(async (tx) => {
      return callback(tx as Transaction);
    });
  }
}

export const transactionManager = new TransactionsService();
