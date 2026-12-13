// Build-time only. The browser and the standalone HTML still load ONE ordinary
// embedded GLB. No per-frame patches, duplicate ghost meshes or network requests.
import {readFileSync} from 'node:fs'
import {brotliDecompressSync} from 'node:zlib'
import {createHash} from 'node:crypto'

export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export const packDir = 'art/spirits/'

export function hospital() {
  const base = readFileSync('public/hospital.glb')
  const read = name => brotliDecompressSync(readFileSync(packDir + name + '.br'))
  const {baseHash, outputHash, spans} = JSON.parse(read('manifest.json'))
  if (digest(base) !== baseHash) throw Error('Base hospital changed. Rebuild both spirits with npm run spirits.')
  const files = new Map([['base', base]])
  const chunks = spans.map(([name, offset, length]) => {
    if (!files.has(name)) files.set(name, read(name))
    return files.get(name).subarray(offset, offset + length)
  })
  const out = Buffer.concat(chunks)
  if (digest(out) !== outputHash) throw Error('Incomplete or corrupted spirit data')
  return out
}
