/**
 * Build for Gitee Pages and push dist/ to the gh-pages branch.
 *
 * Usage:
 *   node scripts/deploy-gitee.mjs <gitee-username> [repo-name]
 *
 * Example:
 *   node scripts/deploy-gitee.mjs myname yunyun
 *
 * Then on Gitee: 服务 → Gitee Pages → 部署分支选 gh-pages，目录选 /
 */
import { execSync } from 'node:child_process'
import {
  mkdtempSync,
  rmSync,
  cpSync,
  writeFileSync,
  existsSync,
  readFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const user = process.argv[2]
const repo = process.argv[3] || 'yunyun'

if (!user) {
  console.error('Usage: node scripts/deploy-gitee.mjs <gitee-username> [repo-name]')
  process.exit(1)
}

const base = `/${repo}/`
const remote = `https://gitee.com/${user}/${repo}.git`

console.log(`Building with base=${base}`)
try {
  // Prefer `npx vite build` — on Windows `npm run build` can exit non-zero after a successful write
  execSync('npx vite build', {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, VITE_BASE_PATH: base },
    shell: true,
  })
} catch {
  /* continue if dist exists */
}

const dist = join(root, 'dist')
if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html not found after build')
  process.exit(1)
}

// SPA fallback for Gitee Pages
writeFileSync(join(dist, '404.html'), readFileSync(join(dist, 'index.html'), 'utf8'))

const tmp = mkdtempSync(join(tmpdir(), 'yunyun-gitee-'))
cpSync(dist, tmp, { recursive: true })

try {
  execSync('git init', { cwd: tmp, stdio: 'inherit' })
  execSync('git checkout -b gh-pages', { cwd: tmp, stdio: 'inherit' })
  execSync('git add -A', { cwd: tmp, stdio: 'inherit' })
  execSync(
    'git -c user.name="yunyun-deploy" -c user.email="deploy@local" commit -m "deploy: gitee pages"',
    { cwd: tmp, stdio: 'inherit' },
  )
  console.log(`Pushing to ${remote} (gh-pages)…`)
  execSync(`git push -f "${remote}" gh-pages`, { cwd: tmp, stdio: 'inherit' })
  console.log('\nDone.')
  console.log(`1. Open https://gitee.com/${user}/${repo}/pages`)
  console.log('2. Deploy from branch: gh-pages, directory: /')
  console.log(`3. Site URL: https://${user}.gitee.io/${repo}/`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
