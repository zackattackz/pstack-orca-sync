import { install, refreshInstalled, status, summarize, uninstall } from './skill-placement.mjs'

const ITEM = 'pstack-sync-version'
const actions = { install, status, uninstall }

const installedVersion = () => status().version?.split('\n')[0] ?? null

async function updateItem(orca, fields) {
  try {
    await orca.host.call('statusBar.update', { id: ITEM, ...fields })
  } catch (error) {
    orca.log(String(error))
  }
}

async function reportSuccess(orca, line, version) {
  orca.log(line)
  await updateItem(orca, { text: version ?? 'pstack Sync', icon: 'check', tone: 'success', tooltip: line })
}

async function reportFailure(orca, line) {
  orca.log(line)
  await updateItem(orca, { text: 'pstack Sync failed', icon: 'error', tone: 'danger', tooltip: line })
}

export function reporting(orca, name, run, version = installedVersion) {
  return async (input) => {
    let summary
    try {
      summary = summarize(run({ dryRun: input?.dryRun === true }))
    } catch (error) {
      await reportFailure(orca, `${name} failed: ${error.message}`)
      throw error
    }
    await reportSuccess(orca, `${name}: ${summary}`, version())
    return summary
  }
}

export default async function activate(orca) {
  for (const [name, run] of Object.entries(actions)) {
    const handler = reporting(orca, name, run)
    orca.commands.register(`pstack-sync.${name}`, handler)
    // Why: lets `orca plugin dev request` and a future panel run the same action.
    orca.panels.handle(name, handler)
  }

  try {
    const refreshed = refreshInstalled()
    if (refreshed) {
      await reportSuccess(orca, `update: ${summarize(refreshed)}`, installedVersion())
    } else {
      const version = installedVersion()
      await updateItem(orca, {
        text: version ?? 'pstack Sync',
        tooltip: version ?? 'pstack Sync: run Install or update to install skills',
      })
    }
  } catch (error) {
    await reportFailure(orca, `update failed: ${error.message}`)
  }
}
