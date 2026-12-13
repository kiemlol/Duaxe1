// Build a lossless patch against the immutable hospital; save only changed
// geometry. Source room, hand, props, scare decoys and all image bytes survive
// unchanged. Expected input: Blender 4.3, independent static mesh nodes + morphs.
import {readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync} from 'node:fs'
import {brotliCompressSync, constants as z} from 'node:zlib'
import assert from 'node:assert/strict'
import {digest, hospital, packDir} from './hospital.mjs'

function parse(path) {
  const glb = readFileSync(path)
  assert.equal(glb.toString('ascii', 0, 4), 'glTF')
  const n = glb.readUInt32LE(12), data = JSON.parse(glb.subarray(20, 20+n))
  assert.equal(data.buffers.length, 1)
  const ranges = data.bufferViews.map(v => [28+n+(v.byteOffset || 0), v.byteLength])
  const view = i => glb.subarray(ranges[i][0], ranges[i][0]+ranges[i][1])
  return {glb, data, ranges, view}
}
const base = parse('public/hospital.glb')
const spirits = parse('exports/spirits.glb')
const expected = ['Spirit','SpecterHead','LeftReach','RightReach','Blindfold','Husk']
for (const side of ['L','R']) for (let i=0; i<3; i++)
  for (const part of ['Upper','Lower','Digits']) expected.push(part+side+i)
assert.deepEqual(spirits.data.nodes.map(n=>n.name).sort(), expected.sort())
const replacement = new Map(spirits.data.nodes.map(n=>[n.name, spirits.data.meshes[n.mesh]]))

// Reuse source indices for all textures, including the UV-calibrated faces.
// Material variants belong to the new ghosts; never modify a shared old material.
const out = structuredClone(base.data)
const oldViews = new Map(base.ranges.map((r,i)=>[digest(base.view(i)), r]))
const changed = new Map()
const spans = [], byteParts = []
const align = n => (4 - n%4)%4
let byteOffset = 0
out.bufferViews = []
out.accessors = []
function addView(src, i, group) {
  const data = src.view(i)
  const old = oldViews.get(digest(data))
  const span = old ? ['base', ...old] : save(group, data)
  spans.push(span)
  byteParts.push(data)
  const index = out.bufferViews.push({...src.data.bufferViews[i], byteOffset})-1
  byteOffset += data.length
  if (align(byteOffset)) {
    // Base starts with magic 'glTF', then 02 00 00 00 for GLB v2.
    const pad = align(byteOffset)
    spans.push(['base', 5, pad])
    byteParts.push(Buffer.alloc(pad))
    byteOffset += pad
  }
  return index
}
function save(group, bytes) {
  if (!changed.has(group)) changed.set(group, {length:0, blocks:[]})
  const dst = changed.get(group)
  const offset = dst.length
  dst.length += bytes.length
  dst.blocks.push(bytes)
  return [group, offset, bytes.length]
}
for (const image of out.images) image.bufferView = addView(base, image.bufferView)
const textureIds = spirits.data.textures.map(t => {
  const bitmap = spirits.data.images[t.source]
  const hash = digest(spirits.view(bitmap.bufferView))
  const id = base.data.textures.findIndex(tex =>
    digest(base.view(base.data.images[tex.source].bufferView)) === hash &&
    JSON.stringify(base.data.samplers[tex.sampler]) === JSON.stringify(spirits.data.samplers[t.sampler]))
  assert.ok(id>=0, 'New bitmap must be added to base: '+bitmap.name)
  return id
})
const materialIds = spirits.data.materials.map(source => {
  const mat = structuredClone(source)
  const tex = mat.pbrMetallicRoughness?.baseColorTexture
  if (tex) tex.index = textureIds[tex.index]
  const index = out.materials.findIndex(m => JSON.stringify(m)===JSON.stringify(mat))
  return index >= 0 ? index : out.materials.push(mat)-1
})

function anatomy(name, mat) {
  if (name==='SpecterHead') return mat==='locks' || mat==='wisps' ? mat : mat==='visage' ? 'face' : 'eyes'
  if (name==='Spirit') return 'linen'
  if (name.endsWith('Reach')) return 'arms'
  if (name==='Husk') return 'thorax'
  if (name==='Blindfold') return mat==='grin' ? 'grin' : 'blindfold'
  return 'limbs-'+name.at(-2).toLowerCase()
}
for (const node of out.nodes) {
  const mesh = replacement.get(node.name)
  const src = mesh ? spirits : base
  const target = out.meshes[node.mesh] = structuredClone(mesh || base.data.meshes[node.mesh])
  for (const p of target.primitives) {
    const key = anatomy(node.name, src.data.materials[p.material].name)
    function accessor(i, morph=false) {
      const a = structuredClone(src.data.accessors[i])
      const move = item => {
        if (item?.bufferView != null) item.bufferView = addView(src, item.bufferView, morph ? 'clench' : key)
      }
      move(a)
      move(a.sparse?.indices)
      move(a.sparse?.values)
      return out.accessors.push(a)-1
    }
    p.indices = accessor(p.indices)
    for (const row of [p.attributes, ...(p.targets || [])])
      for (const name in row) row[name] = accessor(row[name], row !== p.attributes)
    if (mesh) p.material = materialIds[p.material]
  }
}
out.buffers = [{byteLength:byteOffset}]
const json = Buffer.from(JSON.stringify(out))
const header = Buffer.alloc(28+json.length+align(json.length), 32)
header.write('glTF')
header.writeUInt32LE(2,4)
header.writeUInt32LE(header.length+byteOffset,8)
header.writeUInt32LE(header.length-28,12)
header.write('JSON',16)
json.copy(header,20)
header.writeUInt32LE(byteOffset,header.length-8)
header.writeUInt32LE(0x004e4942,header.length-4)
spans.unshift(save('structure',header))
byteParts.unshift(header)
const outputHash = digest(Buffer.concat(byteParts))
const baseHash = digest(base.glb)
mkdirSync(packDir,{recursive:true})
const files = new Set()
function pack(key, bytes) {
  const compressed = brotliCompressSync(bytes, {params:{[z.BROTLI_PARAM_QUALITY]:6}})
  writeFileSync(packDir+key+'.br',compressed)
  console.log(key, compressed.length)
  files.add(key+'.br')
}
for (const [key, group] of changed) pack(key, Buffer.concat(group.blocks))
pack('manifest.json',Buffer.from(JSON.stringify({baseHash, outputHash, spans})))
for (const file of readdirSync(packDir)) if (file.endsWith('.br') && !files.has(file)) unlinkSync(packDir+file)
assert.equal(digest(hospital()),outputHash)
console.log('Verified merged GLB:',header.length+byteOffset,'bytes', outputHash)
