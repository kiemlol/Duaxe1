import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group, Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {digest, hospital} from './hospital.mjs'

// Use the real Three.js GLB parser and rig code in Node. Only the browser
// image decoder is mocked; fingerprint its full input, not rendered pixels.
globalThis.self = globalThis
globalThis.createImageBitmap = async blob => ({hash:digest(new Uint8Array(await blob.arrayBuffer()))})
const load = bytes => new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset+bytes.length),'')
const before = (await load(readFileSync('public/hospital.glb'))).scene
const after = (await load(hospital())).scene
const modules = async file => {
  const source = readFileSync(file,'utf8').replace("'three'", JSON.stringify(import.meta.resolve('three')))
  return import('data:text/javascript,'+encodeURIComponent(source))
}

function snapshot(root) {
  const meshes = []
  root.traverse(o=>{
    if (!o.isMesh) return
    const g = o.geometry, m = o.material
    meshes.push({
      mat:m.name, color:m.color.toArray(), image:m.map?.image.hash,
      indices:digest(g.index.array),
      attributes:Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,digest(v.array)])),
    })
  })
  return {position:root.position.toArray(), meshes}
}

test('only the two spirits change; hand, hospital, sheet decoy, materials and meshes remain intact',()=>{
  const names = s=>s.children.map(o=>o.name)
  assert.deepEqual(names(after),names(before))
  const unchanged = names(before).filter(n=>!/^(Spirit|SpecterHead|LeftReach|RightReach|Husk|Blindfold|(Upper|Lower|Digits)[LR][012])$/.test(n))
  assert.ok(unchanged.includes('Hand') && unchanged.includes('Ward') && unchanged.includes('WindingSheet'))
  for (const name of unchanged)
    assert.deepEqual(snapshot(after.getObjectByName(name)),snapshot(before.getObjectByName(name)),name)
  for (const name of ['SpecterHead','Blindfold'])
    assert.notDeepEqual(snapshot(after.getObjectByName(name)),snapshot(before.getObjectByName(name)),name)
})

test('real rigs: textured faces, Clench, six planted limbs and finite poses',async()=>{
  const {apparition} = await modules('characters.js')
  const {crawler} = await modules('crawler.js')
  const scene = new Scene()
  const put = (obj,x,y,z,r=0,parent=scene)=>{
    obj.position.set(x,y,z); obj.rotation.y=r; parent.add(obj); return obj
  }
  const model = (name,...args)=>put(after.getObjectByName(name).clone(),...args)
  const ghost = apparition(model,put), ceiling = crawler(model,put)
  scene.add(ceiling.body)
  const faces = {}
  scene.traverse(o=>{
    if (o.isMesh) faces[o.material.name]=o
  })
  for (const name of ['grin','visage']) assert.ok(faces[name]?.material.map.image.hash, name)
  const jaw = faces.visage
  assert.equal(jaw.morphTargetDictionary.Clench,0)
  assert.equal(ceiling.body.children.length,20) // torso + neck + 6 × (upper, lower, digits)
  let open = Infinity, clamped = 0
  for (let i=0;i<120;i++) {
    const t=i/30
    ghost.pose(t,5-i*.04,false,0)
    ceiling.pose(t,1/30,1,i<40?1:0,i>80?1:0)
    scene.updateMatrixWorld()
    scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite), o.name))
    open=Math.min(open,jaw.morphTargetInfluences[0])
    clamped=Math.max(clamped,jaw.morphTargetInfluences[0])
  }
  assert.ok(open===0 && clamped>.5)
})
