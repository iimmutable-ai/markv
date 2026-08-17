// Copies the built Tauri binary (and installers, if present) into bin/
// under the project root, so the deliverable lives in one predictable place.
// Run manually after `npm run tauri build`, or via `npm run dist`.
import { cp, mkdir, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const root = path.resolve(process.cwd())
const releaseDir = path.join(root, 'src-tauri', 'target', 'release')
const bundleDir = path.join(releaseDir, 'bundle')
const binDir = path.join(root, 'bin')

const binaryName = process.platform === 'win32' ? 'markv.exe' : 'markv'
const binaryPath = path.join(releaseDir, binaryName)

async function main() {
  if (!existsSync(binaryPath)) {
    console.error(
      `error: ${path.relative(root, binaryPath)} not found — run \`npm run tauri build\` first`
    )
    process.exit(1)
  }

  await mkdir(binDir, { recursive: true })
  await cp(binaryPath, path.join(binDir, binaryName))
  console.log(`copied ${path.relative(root, binaryPath)} -> bin/${binaryName}`)

  // Attach installers (.msi/.exe on Windows, .dmg/.app on macOS, .deb/.AppImage on Linux)
  const installerExt = /\.(msi|exe|dmg|deb|AppImage|rpm)$/
  if (existsSync(bundleDir)) {
    for (const entry of await readdir(bundleDir, { recursive: true })) {
      if (installerExt.test(String(entry))) {
        const src = path.join(bundleDir, String(entry))
        const dest = path.join(binDir, path.basename(String(entry)))
        await cp(src, dest)
        console.log(`copied ${path.relative(root, src)} -> bin/${path.basename(dest)}`)
      }
    }
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
