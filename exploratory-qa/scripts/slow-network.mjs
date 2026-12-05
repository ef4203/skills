#!/usr/bin/env node
// Slows the network of one agent-browser session (Chrome only) until this process is killed;
// Chrome drops the emulation by itself when the connection closes.
//   node slow-network.mjs <session> [slow-3g|fast-3g|high-latency]
import { execFileSync } from 'node:child_process'

// latency in ms, throughput in bytes/s (-1 = unlimited); the 3G values are those of Chrome DevTools
const profiles = {
  'slow-3g': { latency: 2000, downloadThroughput: 50_000, uploadThroughput: 50_000 },
  'fast-3g': { latency: 563, downloadThroughput: 180_000, uploadThroughput: 84_000 },
  'high-latency': { latency: 5000, downloadThroughput: -1, uploadThroughput: -1 },
}
const [session, name = 'slow-3g'] = process.argv.slice(2)
if (!session || !profiles[name]) {
  console.error(`usage: slow-network.mjs <session> [${Object.keys(profiles).join('|')}]`)
  process.exit(2)
}

const url = execFileSync('agent-browser', ['--session', session, 'get', 'cdp-url'], { encoding: 'utf8' }).trim()
const ws = new WebSocket(url)
const pending = new Map()
let id = 0
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params, sessionId }))
  })
ws.onmessage = ({ data }) => {
  const message = JSON.parse(data)
  const call = pending.get(message.id)
  if (!call) return
  pending.delete(message.id)
  if (message.error) call.reject(new Error(message.error.message))
  else call.resolve(message.result)
}
ws.onerror = () => {
  console.error(`cannot connect to ${url}`)
  process.exit(1)
}
ws.onclose = () => process.exit(0) // the browser was closed
ws.onopen = async () => {
  // shortcut: only the tabs open now; restart the script after opening a tab
  const { targetInfos } = await send('Target.getTargets')
  const pages = targetInfos.filter((t) => t.type === 'page')
  if (pages.length === 0) {
    console.error('no open page in this session')
    process.exit(1)
  }
  for (const { targetId } of pages) {
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    await send('Network.enable', {}, sessionId)
    await send('Network.emulateNetworkConditions', { offline: false, ...profiles[name] }, sessionId)
  }
  console.log(`${name} active on ${pages.length} tab(s) of ${session}; kill this process to stop`)
}
