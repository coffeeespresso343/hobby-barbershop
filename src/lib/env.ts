import { parseEnv } from "./envSchema";

/** Validated environment. Importing this throws early if the config is wrong. */
export const env = parseEnv(import.meta.env);
