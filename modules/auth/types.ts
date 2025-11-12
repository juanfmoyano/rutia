import type { Session } from "@/modules/auth/schema";
import type { User } from "@/modules/users/schema";

export type SignUpEmailParams = Pick<User, "email" | "name"> & {
  password: string;
};

export type SignInEmailParams = Pick<User, "email"> & {
  password: string;
};

export type AuthSession = {
  user: Pick<User, "id" | "email" | "name" | "emailVerified"> & {
    image: string | null;
  };
  session: Pick<Session, "id" | "userId" | "expiresAt">;
};

export type GetSessionParams = {
  headers: Headers;
};

export type AuthHandlers =
  | { handler: (request: Request) => Promise<Response> }
  | ((request: Request) => Promise<Response>);

export interface IAuthService {
  getAuthHandlers(): AuthHandlers;
  signUpEmail(params: SignUpEmailParams): Promise<void>;
  signInEmail(params: SignInEmailParams): Promise<void>;
  signOut(params: GetSessionParams): Promise<void>;
  getSession(params: GetSessionParams): Promise<AuthSession | null>;
}
