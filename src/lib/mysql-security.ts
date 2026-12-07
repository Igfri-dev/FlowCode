import type { ConnectionOptions } from "mysql2/promise";

export function getMysqlSecurityOptions(
  env: Readonly<Record<string, string | undefined>> = process.env,
): Pick<ConnectionOptions, "ssl" | "serverPublicKey"> {
  const ssl = env.MYSQL_SSL;
  if (ssl && ssl !== "true" && ssl !== "false") {
    throw new Error("MYSQL_SSL must be true or false.");
  }
  const ca = env.MYSQL_SSL_CA?.replace(/\\n/g, "\n");
  if (ca && ssl === "false") {
    throw new Error("MYSQL_SSL_CA requires TLS; remove MYSQL_SSL=false.");
  }
  return {
    ...(ssl === "true" || ca
      ? { ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) } }
      : {}),
    ...(env.MYSQL_SERVER_PUBLIC_KEY
      ? { serverPublicKey: env.MYSQL_SERVER_PUBLIC_KEY.replace(/\\n/g, "\n") }
      : {}),
  };
}
