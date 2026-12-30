const { test } = require('node:test');
const assert = require('node:assert/strict');
const { observeFeishuAccount } = require('../dist/account-observation');
const { feishuChatDriver } = require('../dist/feishu-chat-driver');
const row = { id:'x', org_id:'o', status:'enabled', credentials_ref:'keychain:lark-cli' };

test('observes the shared CLI identity without declaring quota or operation permission', async () => {
  assert.deepEqual(await observeFeishuAccount(row,async()=>({installed:true,authenticated:true})),{authorization:'authenticated',quotas:[]});
  assert.deepEqual(await observeFeishuAccount(row,async()=>({installed:true,authenticated:false})),{authorization:'unknown',quotas:[]});
  assert.deepEqual(await observeFeishuAccount(row,async()=>{throw new Error('offline');}),{authorization:'unknown',quotas:[]});
});
test('does not probe a different identity or a disabled installation',async()=>{
  let calls=0; const fail=async()=>{calls++; throw new Error('must not run');};
  assert.equal((await observeFeishuAccount({...row,status:'disabled'},fail)).authorization,'unknown');
  assert.equal((await observeFeishuAccount({...row,credentials_ref:'keychain:other'},fail)).authorization,'unknown');
  assert.equal(calls,0);
  assert.equal(typeof feishuChatDriver.observeConnection,'function');
});

test('registered driver only reads the active probe', async () => {
  const probes = require('../dist/probe');
  const original = probes.probeLarkCli;
  probes.probeLarkCli = async () => ({ installed: true, authenticated: true });
  try {
    assert.deepEqual(await feishuChatDriver.observeConnection(row), { authorization: 'authenticated', quotas: [] });
  } finally { probes.probeLarkCli = original; }
});

test('declares the current shared identity instead of independent accounts', () => {
  const catalog = feishuChatDriver.installCatalog();
  assert.deepEqual(catalog.identity, { mode: 'shared' });
});
