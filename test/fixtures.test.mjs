import assert from 'node:assert/strict';
import test from 'node:test';
import { readRecords, startPeer } from '../local/peer.mjs';

test('重提记录可按传输连接和舞台提交分别关联合成事实', async () => {
  const data = await readRecords();
  assert.ok(data.requests.every(request => data.sessions.some(state =>
    request.ingress === state.ingress && request.transport === state.transport && request.at >= state.at)));
  const duplicate = data.requests.filter(item => item.operation === 'take-4');
  assert.equal(new Set(duplicate.map(item => item.ingress)).size, 2);
  assert.equal(new Set(duplicate.map(item => item.cue)).size, 2);
  const applied = data.stageObservations.find(item => item.action === 'applied');
  assert.ok(applied.loggedAt < applied.confirmAt);
  assert.ok(data.operators.some(item => item.operator === applied.operator && item.until < applied.confirmAt));
});

test('观察端从回环地址收到原样合成消息', async t => {
  const observations = await readRecords();
  const entries = Object.values(observations).find(value => Array.isArray(value) && value.length);
  const payload = Buffer.from(JSON.stringify(entries[0]));
  const receiver = await startPeer();
  t.after(() => receiver.close());
  const response = await fetch(receiver.base + '/observe', { method: 'POST', body: payload });
  assert.equal(response.status, 202);
  const received = await (await fetch(receiver.base + '/observations')).json();
  assert.equal(received.length, 1);
  assert.deepEqual(Buffer.from(received[0].body, 'base64'), payload);
});
