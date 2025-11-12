import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { usersTable } from "@/modules/db/schemas/users";

// Base schema for selecting users
export const UserSchema = createSelectSchema(usersTable);

// Create schema for inserting users
export const CreateUserSchema = createInsertSchema(usersTable, {
  email: z.string().email("Invalid email format"),
  name: z.string().min(1, "Name is required"),
}).omit({
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
});

// Update schema for updating users
export const UpdateUserSchema = CreateUserSchema.extend({
  id: z.string(),
}).partial();

// Type exports
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
