import assert from "node:assert/strict";
import test from "node:test";
import { getMysqlSecurityOptions } from "../src/lib/mysql-security";

test("keeps mysql2 authentication protections enabled by default", () => {
  assert.deepEqual(getMysqlSecurityOptions({}), {});
  assert.deepEqual(getMysqlSecurityOptions({ MYSQL_SSL: "false" }), {});
});

test("enables verified TLS using system trust or a supplied CA", () => {
  assert.deepEqual(getMysqlSecurityOptions({ MYSQL_SSL: "true" }), {
    ssl: { rejectUnauthorized: true },
  });
  assert.deepEqual(getMysqlSecurityOptions({ MYSQL_SSL_CA: "ca\\ncontents" }), {
    ssl: { rejectUnauthorized: true, ca: "ca\ncontents" },
  });
});

test("rejects ambiguous TLS settings instead of disabling verification", () => {
  assert.throws(() => getMysqlSecurityOptions({ MYSQL_SSL: "yes" }), /MYSQL_SSL/);
  assert.throws(() => getMysqlSecurityOptions({ MYSQL_SSL: "false", MYSQL_SSL_CA: "ca" }), /requires TLS/);
});

test("allows a trusted pinned RSA key without enabling key retrieval", () => {
  assert.deepEqual(getMysqlSecurityOptions({ MYSQL_SERVER_PUBLIC_KEY: "key\\ncontents" }), {
    serverPublicKey: "key\ncontents",
  });
});
