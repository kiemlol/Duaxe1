import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {hospital} from './art/hospital.mjs'

export default {
  plugins: [{
    name: 'am-vien-spirits',
    configureServer(server) {
      const glb = hospital()
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/hospital.glb') return next()
        res.setHeader('Content-Type', 'model/gltf-binary')
        res.setHeader('Cache-Control', 'no-store')
        res.end(glb)
      })
    },
    writeBundle({dir}) {
      writeFileSync(join(dir, 'hospital.glb'), hospital())
    },
  }],
}
