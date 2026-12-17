import {serialize} from './exporter.js'
import fs from 'node:fs'
serialize().arrayBuffer().then(t=>fs.writeFileSync('Qingming.glb',new Uint8Array(t)))
