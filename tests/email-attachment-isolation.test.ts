import assert from "node:assert/strict";
import test from "node:test";
import nodemailer from "nodemailer";

test("inline images do not leak into later messages through shared attachments", async () => {
  const attachments = [{ filename: "logo.txt", content: "logo" }];
  const transport = nodemailer.createTransport(
    { streamTransport: true, buffer: true, attachDataUrls: true },
    { attachments },
  );
  try {
    const first = await transport.sendMail({
      from: "app@example.com",
      to: "alice@example.com",
      html: '<img src="data:image/png;base64,aGVsbG8=">',
    });
    const second = await transport.sendMail({
      from: "app@example.com",
      to: "bob@example.com",
      html: "<p>Password reset</p>",
    });
    assert.match(first.message.toString(), /image\/png/);
    assert.doesNotMatch(second.message.toString(), /image\/png/);
    assert.match(second.message.toString(), /logo\.txt/);
    assert.equal(attachments.length, 1);
  } finally {
    transport.close();
  }
});
