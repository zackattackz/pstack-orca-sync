import assert from 'node:assert/strict'
import test from 'node:test'
import { reporting } from '../main.mjs'

function fakeOrca() {
  const logs = []
  const updates = []
  return {
    logs,
    updates,
    log: (line) => logs.push(line),
    host: { call: async (method, params) => updates.push({ method, params }) },
  }
}

const placed = { home: '/home/someone/.pstack-orca-sync', version: 'pstack 1.2.3', agents: [{ agent: 'claude', status: 'ok', placed: 65, skipped: [] }] }

test('a command that worked shows its summary in the status bar and the log', async () => {
  const orca = fakeOrca()
  const handler = reporting(orca, 'install', () => placed, () => 'pstack 1.2.3')

  const summary = await handler({})

  assert.match(summary, /claude: 65 skills/)
  assert.deepEqual(orca.logs, [`install: ${summary}`])
  assert.deepEqual(orca.updates, [
    {
      method: 'statusBar.update',
      params: { id: 'pstack-sync-version', text: 'pstack 1.2.3', icon: 'check', tone: 'success', tooltip: `install: ${summary}` },
    },
  ])
})

test('a command that failed shows the error in the status bar and the log, and still fails', async () => {
  const orca = fakeOrca()
  const handler = reporting(orca, 'install', () => { throw new Error('EACCES: permission denied') }, () => null)

  await assert.rejects(handler({}), /EACCES/)

  assert.deepEqual(orca.logs, ['install failed: EACCES: permission denied'])
  assert.deepEqual(orca.updates, [
    {
      method: 'statusBar.update',
      params: { id: 'pstack-sync-version', text: 'pstack Sync failed', icon: 'error', tone: 'danger', tooltip: 'install failed: EACCES: permission denied' },
    },
  ])
})

test('a dry run is passed on to the command', async () => {
  const orca = fakeOrca()
  let received
  const handler = reporting(orca, 'install', (options) => { received = options; return placed }, () => null)

  await handler({ dryRun: true })

  assert.deepEqual(received, { dryRun: true })
  assert.equal(orca.updates[0].params.text, 'pstack Sync')
})
