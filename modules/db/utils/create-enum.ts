import { pgEnum } from "drizzle-orm/pg-core";
import { z } from "zod";

export const createEnum = <T extends string>(
  name: string,
  values: readonly [T, ...T[]],
) => {
  const enumObj = Object.fromEntries(
    values.map((value) => [value, value]),
  ) as Record<T, T>;

  const dbEnum = pgEnum(name, values);

  const zodEnum = z.enum(values);

  return {
    enumObj,
    dbEnum,
    zodEnum,
  };
};
