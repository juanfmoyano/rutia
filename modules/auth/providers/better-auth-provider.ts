import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import type {
  AuthHandlers,
  AuthSession,
  GetSessionParams,
  IAuthService,
  SignInEmailParams,
  SignUpEmailParams,
} from "@/modules/auth/types";
import { EnvVarName, envService } from "@/modules/core/services/env-service";
import * as schema from "@/modules/db/schemas";
import { DBService } from "@/modules/db/service";

export class BetterAuthProvider implements IAuthService {
  private auth;

  constructor() {
    this.auth = betterAuth({
      database: drizzleAdapter(DBService.instance.db, {
        provider: "pg",
        schema: {
          ...schema,
          user: schema.usersTable,
          account: schema.accountsTable,
          session: schema.sessionsTable,
          verification: schema.verificationsTable,
        },
      }),
      secret: envService.get(EnvVarName.BETTER_AUTH_SECRET),
      baseURL: envService.get(EnvVarName.BETTER_AUTH_URL),
      emailAndPassword: {
        enabled: true,
        requireEmailVerification: false,
      },
      plugins: [nextCookies()],
    });
  }

  async signUpEmail(params: SignUpEmailParams): Promise<void> {
    const result = await this.auth.api.signUpEmail({
      body: {
        email: params.email,
        password: params.password,
        name: params.name,
      },
    });

    if (!result?.user || !result?.token) {
      throw new Error("Sign up failed");
    }
  }

  async signInEmail(params: SignInEmailParams): Promise<void> {
    const result = await this.auth.api.signInEmail({
      body: {
        email: params.email,
        password: params.password,
      },
    });

    if (!result?.user.id || !result?.token) {
      throw new Error("Sign in failed");
    }
  }

  async signOut(params: GetSessionParams): Promise<void> {
    const result = await this.auth.api.signOut(params);
    if (!result.success) {
      throw new Error("Sign out failed");
    }
  }

  async getSession(params: GetSessionParams): Promise<AuthSession | null> {
    const result = await this.auth.api.getSession(params);
    return result as AuthSession | null;
  }

  getAuthHandlers(): AuthHandlers {
    return this.auth;
  }
}
