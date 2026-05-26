import { z } from 'zod';

export const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().url(),
    JWT_SECRET: z.string(),
    CLOUDINARY_API_SECRET: z.string(),
    CLOUDINARY_API_KEY: z.string(),
    CLOUD_NAME: z.string(),
    REDIS_URL: z.string().url(),
});

export type Env = z.infer<typeof envSchema>;

export function validate(config: Record<string, unknown>) {
    const result = envSchema.safeParse(config);

    if (!result.success) {
        console.error('❌ Invalid environment variables:', result.error.format());
        throw new Error('Invalid environment variables');
    }

    return result.data;
}