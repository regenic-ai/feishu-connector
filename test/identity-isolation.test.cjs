const { test } = require("node:test");
const assert = require("node:assert/strict");
const { LarkCliClient } = require("../dist/feishu-cli-client");
const { probeLarkCliAuth } = require("../dist/probe");
const { feishuChatDriver } = require("../dist/feishu-chat-driver");
const { cacheFeishuReadStatus } = require("../dist/feishu-attention");
const json = data => ({ stdout: JSON.stringify(data), stderr: "", exit_code: 0 });

test("named profiles isolate probes, same chat IDs and sends without changing defaults", async () => {
  const sent = [];
  const spawn = async ({ command }) => {
    assert.equal(command[1], "--profile");
    const profile = command[2];
    if (command.includes("auth")) return json({ ok: true, identity: profile === "a" ? "user" : "bot" });
    if (command.includes("POST")) {
      sent.push(profile);
      return json({ code: 0, data: { message_id: "om_" + profile } });
    }
    return json({ code: 0, data: { chat_id: "oc_same", name: profile, chat_mode: "group" } });
  };
  assert.equal(await probeLarkCliAuth({ profile: "a", spawn }), true);
  assert.equal(await probeLarkCliAuth({ profile: "b", spawn }), false);
  const clients = ["a", "b"].map(profile => new LarkCliClient({ profile, spawn }));
  assert.equal((await clients[0].getChat("oc_same")).name, "a");
  assert.equal((await clients[1].getChat("oc_same")).name, "b");
  await Promise.all(clients.map(client => client.sendText({ chat_id: "oc_same", text: "test" })));
  assert.deepEqual(sent.sort(), ["a", "b"]);
  assert.throws(() => new LarkCliClient({ profile: "a", userToken: {} }));
  assert.throws(() => new LarkCliClient({ profile: "" }));
});

test("installation-local read marks cannot clear a sibling connection", async () => {
  const thread = { source: "feishu", target: "oc_same", latest_inbound: { external_id: "om_same" } };
  const rows = ["a", "b"].map(id => ({ org_id: "org", id, status: "enabled", config: {} }));
  for (const row of rows) cacheFeishuReadStatus("om_same", false, JSON.stringify([row.org_id, row.id]));
  await feishuChatDriver.ackAttention(rows[0], thread);
  const states = await Promise.all(rows.map(row => feishuChatDriver.readAttention(row, [thread], {}, {})));
  assert.deepEqual(states.map(state => state.get("feishu:oc_same").unread), [false, true]);
});
