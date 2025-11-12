"use client";

import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/modules/auth/actions";

export function SignOutButton() {
  const { execute, status } = useAction(signOutAction, {
    onSuccess: () => {
      toast.success("Signed out successfully");
    },
    onError: () => {
      toast.error("Failed to sign out");
    },
  });

  return (
    <Button
      onClick={() => execute()}
      variant="outline"
      disabled={status === "executing"}
    >
      {status === "executing" ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
