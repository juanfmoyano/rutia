import type { Transaction } from "@/modules/core/types/transactions";
import { DBService } from "@/modules/db/service";

export abstract class BaseService {
  protected db = DBService.instance.db;
  protected getDb(tx?: Transaction) {
    return tx ?? this.db;
  }
}
