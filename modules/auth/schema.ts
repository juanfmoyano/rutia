import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { accountsTable } from "@/modules/db/schemas/accounts";
import { sessionsTable } from "@/modules/db/schemas/sessions";
import { verificationsTable } from "@/modules/db/schemas/verifications";

export const SessionSchema = createSelectSchema(sessionsTable);

export const CreateSessionSchema = createInsertSchema(sessionsTable, {
  token: z.string().min(1, "Token is required"),
  userId: z.string().min(1, "User ID is required"),
  expiresAt: z.date(),
}).omit({
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

export const UpdateSessionSchema = CreateSessionSchema.extend({
  id: z.string(),
}).partial();

export type Session = z.infer<typeof SessionSchema>;
export type CreateSession = z.infer<typeof CreateSessionSchema>;
export type UpdateSession = z.infer<typeof UpdateSessionSchema>;

export const AccountSchema = createSelectSchema(accountsTable);

export const CreateAccountSchema = createInsertSchema(accountsTable, {
  accountId: z.string().min(1, "Account ID is required"),
  providerId: z.string().min(1, "Provider ID is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
}).omit({
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

export const UpdateAccountSchema = CreateAccountSchema.extend({
  id: z.string(),
}).partial();

export type Account = z.infer<typeof AccountSchema>;
export type CreateAccount = z.infer<typeof CreateAccountSchema>;
export type UpdateAccount = z.infer<typeof UpdateAccountSchema>;

export const VerificationSchema = createSelectSchema(verificationsTable);

export const CreateVerificationSchema = createInsertSchema(verificationsTable, {
  identifier: z.string().min(1, "Identifier is required"),
  value: z.string().min(1, "Value is required"),
  expiresAt: z.date(),
}).omit({
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

export const UpdateVerificationSchema = CreateVerificationSchema.extend({
  id: z.string(),
}).partial();

export type Verification = z.infer<typeof VerificationSchema>;
export type CreateVerification = z.infer<typeof CreateVerificationSchema>;
export type UpdateVerification = z.infer<typeof UpdateVerificationSchema>;
