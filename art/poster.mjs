import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pose,unpack,software} from '../renderer.mjs'
const mesh=unpack(gunzipSync(readFileSync('assets/astro.mesh')).buffer)
const paint=software(mesh,readFileSync('art/atlas.raw'))
const w=1600,pixels=new Uint8ClampedArray(w*w*4)
paint(pose(),pixels,w)
writeFileSync('art/poster.raw',pixels)
