import { createSafeActionClient } from "next-safe-action";

export const actionClient = createSafeActionClient({
  handleServerError: (error: Error) => {
    console.error("Action error:", error);
    return error.message;
  },
});
