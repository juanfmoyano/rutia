"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type SignInInput, SignInSchema } from "@/modules/auth/action-schemas";
import { signInAction } from "@/modules/auth/actions";

export function SignInForm() {
  const form = useForm<SignInInput>({
    resolver: zodResolver(SignInSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { execute, status } = useAction(signInAction, {
    onSuccess: () => {
      toast.success("Welcome back!");
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "Failed to sign in. Please try again.");
    },
  });

  const onSubmit = (data: SignInInput) => {
    execute(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  {...field}
                  disabled={status === "executing"}
                />
              </FormControl>
              <FormDescription
                className={cn({ hidden: form.formState.errors.email })}
              >
                Your email address.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="••••••••"
                  {...field}
                  disabled={status === "executing"}
                />
              </FormControl>
              <FormDescription
                className={cn({ hidden: form.formState.errors.password })}
              >
                Enter your password.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={status === "executing"}
        >
          {status === "executing" ? "Signing in..." : "Sign In"}
        </Button>
      </form>
    </Form>
  );
}
