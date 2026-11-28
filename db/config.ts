export interface DatabaseConfig {
  url: string;
  authToken?: string;
}

const DEV_DATABASE_URL = "file:cutlink.db";
const HOSTED_URL_PROTOCOLS = ["libsql:", "https:"];

/** Convert resolved settings into the object shape libSQL and Drizzle Kit take. */
export function toLibsqlCredentials(config: DatabaseConfig) {
  return config.authToken
    ? { url: config.url, authToken: config.authToken }
    : { url: config.url };
}

function isHostedUrl(url: string) {
  try {
    return HOSTED_URL_PROTOCOLS.includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

/**
 * Resolve the libSQL connection settings from the environment.
 *
 * Development defaults to a local SQLite file. Production must supply a
 * hosted libSQL URL: Vercel's file system is temporary, so a file cannot be
 * the production store.
 */
export function resolveDatabaseConfig(env: NodeJS.ProcessEnv): DatabaseConfig {
  const url = env.LIBSQL_URL;

  if (url) {
    if (env.NODE_ENV === "production" && !isHostedUrl(url)) {
      throw new Error("LIBSQL_URL must be a hosted libSQL URL in production");
    }

    const authToken = env.LIBSQL_AUTH_TOKEN;
    return authToken ? { url, authToken } : { url };
  }

  if (env.NODE_ENV === "production") {
    throw new Error("LIBSQL_URL must be set in production");
  }

  return { url: DEV_DATABASE_URL };
}
