import { toNextJsHandler } from "better-auth/next-js";
import { authService } from "@/modules/auth/service";
export const { POST, GET } = toNextJsHandler(authService.getAuthHandlers());
