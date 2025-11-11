import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url(),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

type EnvSchema = z.infer<typeof envSchema>;

export const EnvVarName = Object.keys(envSchema.shape) as unknown as Record<
  keyof EnvSchema,
  keyof EnvSchema
>;

class EnvService {
  private env: EnvSchema;

  constructor() {
    const result = envSchema.safeParse(process.env);

    if (!result.success) {
      const errors = result.error.issues
        .map((e) => `${String(e.path.join("."))}: ${e.message}`)
        .join(", ");
      throw new Error(`Environment validation failed: ${errors}`);
    }

    this.env = result.data;
  }

  get(key: keyof EnvSchema): EnvSchema[typeof key] {
    return this.env[key];
  }
}

export const envService = new EnvService();
