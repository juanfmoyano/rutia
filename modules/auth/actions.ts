"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { actionClient } from "@/lib/action-client";
import { SignInSchema, SignUpSchema } from "@/modules/auth/action-schemas";
import { authService } from "@/modules/auth/service";

export const signUpAction = actionClient
  .inputSchema(SignUpSchema)
  .action(async ({ parsedInput }) => {
    await authService.signUpEmail(parsedInput);
    redirect("/dashboard");
  });

export const signInAction = actionClient
  .inputSchema(SignInSchema)
  .action(async ({ parsedInput }) => {
    await authService.signInEmail(parsedInput);
    redirect("/dashboard");
  });

export const signOutAction = actionClient.action(async () => {
  const headersList = await headers();
  await authService.signOut({ headers: headersList });
  redirect("/sign-in");
});
