import { z } from "zod";
import { CreateAccountSchema } from "@/modules/auth/schema";
import { CreateUserSchema } from "@/modules/users/schema";

export const SignInSchema = z.object({
  email: CreateUserSchema.shape.email,
  password: CreateAccountSchema.shape.password,
});

export const SignUpSchema = z.object({
  name: CreateUserSchema.shape.name,
  email: CreateUserSchema.shape.email,
  password: CreateAccountSchema.shape.password,
});

export type SignInInput = z.infer<typeof SignInSchema>;
export type SignUpInput = z.infer<typeof SignUpSchema>;
