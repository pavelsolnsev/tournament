import { spawnSync } from 'node:child_process'
import { closeSync, openSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('..', import.meta.url))
const buildLog = new URL('../qa-build.log', import.meta.url)
const nuxtCli = fileURLToPath(new URL('../node_modules/nuxt/bin/nuxt.mjs', import.meta.url))

console.log('[qa] Production build (qa-build.log)')
const logHandle = openSync(buildLog, 'w')
let build
try {
  build = spawnSync(process.execPath, [nuxtCli, 'build'], {
    cwd: projectRoot,
    stdio: ['inherit', logHandle, logHandle],
  })
} finally {
  closeSync(logHandle)
}

if (build.status === 0) {
  console.log('[qa] Production build passed')
} else {
  if (build.error) console.error(build.error)
  if (build.signal) console.error(`[qa] Build interrupted by ${build.signal}`)
  console.error(readFileSync(buildLog, 'utf8').trimEnd().split(/\r?\n/).slice(-40).join('\n'))
  console.error('[qa] Production build failed. Full output: qa-build.log')
  process.exitCode = build.status ?? 1
}
