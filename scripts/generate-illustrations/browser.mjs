import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

export async function startBrowser() {
  const executable = process.env.CHROMIUM_PATH || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium', '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(existsSync)
  if (!executable) throw new Error('Set CHROMIUM_PATH to a Chromium or Chrome executable.')
  const profileRoot = resolve(tmpdir())
  const profile = await mkdtemp(join(profileRoot, 'oryvanto-chrome-'))
  if (dirname(resolve(profile)) !== profileRoot) throw new Error('Unexpected Chromium profile path.')
  const chrome = spawn(executable, ['--headless', '--no-first-run', '--disable-background-networking',
    '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--remote-debugging-port=0',
    `--user-data-dir=${profile}`, ...(process.env.CHROMIUM_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
    'about:blank'], { stdio: 'ignore', windowsHide: true })
  let exitError
  chrome.on('error', (error) => { exitError = error })
  chrome.on('exit', (code) => { exitError ||= new Error(`Chromium exited with code ${code}.`) })
  async function close() {
    chrome.kill()
    await delay(250)
    await rm(profile, { recursive: true, force: true, maxRetries: 4 }).catch(() => {})
  }
  try {
    let port
    for (let attempt = 0; attempt < 150 && !port; attempt++) {
      if (exitError) throw exitError
      await delay(100)
      port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0]
    }
    if (!port) throw new Error('Chromium did not start its local debugging endpoint.')
    const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json())
    const socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true })
      socket.addEventListener('error', reject, { once: true })
    })
    let nextId = 0
    const pending = new Map()
    const handlers = new Map()
    socket.addEventListener('message', ({ data }) => {
      const { id, method, params, result, error } = JSON.parse(data)
      if (method) handlers.get(method)?.(params)
      if (!pending.has(id)) return
      const { resolve, reject, timeout } = pending.get(id)
      clearTimeout(timeout)
      pending.delete(id)
      if (error) reject(new Error(error.message))
      else resolve(result)
    })
    function send(method, params) {
      return new Promise((resolve, reject) => {
        const id = ++nextId
        const timeout = setTimeout(() => {
          pending.delete(id)
          reject(new Error(`Chromium did not answer ${method}.`))
        }, 30000)
        pending.set(id, { resolve, reject, timeout })
        socket.send(JSON.stringify({ id, method, params }))
      })
    }
    async function evaluate(expression) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text)
      return result.value
    }
    return { send, evaluate, on: (method, handler) => handlers.set(method, handler), close: async () => { socket.close(); await close() } }
  } catch (error) {
    await close()
    throw error
  }
}

