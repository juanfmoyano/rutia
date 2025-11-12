import { BetterAuthProvider } from "./providers/better-auth-provider";
import type { IAuthService } from "./types";

export const authService: IAuthService = new BetterAuthProvider();
