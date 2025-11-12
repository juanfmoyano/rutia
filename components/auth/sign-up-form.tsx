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
import { type SignUpInput, SignUpSchema } from "@/modules/auth/action-schemas";
import { signUpAction } from "@/modules/auth/actions";

export function SignUpForm() {
  const form = useForm<SignUpInput>({
    resolver: zodResolver(SignUpSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const { execute, status } = useAction(signUpAction, {
    onSuccess: () => {
      toast.success("Account created successfully!");
    },
    onError: ({ error }) => {
      toast.error(
        error.serverError || "Failed to create account. Please try again.",
      );
    },
  });

  const onSubmit = (data: SignUpInput) => {
    execute(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="John Doe"
                  {...field}
                  disabled={status === "executing"}
                />
              </FormControl>
              <FormDescription
                className={cn({ hidden: form.formState.errors.name })}
              >
                Enter your full name.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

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
                Choose a secure password.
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
          {status === "executing" ? "Creating account..." : "Sign Up"}
        </Button>
      </form>
    </Form>
  );
}
