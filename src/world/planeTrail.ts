import { abs, attribute, dot, float, Fn, fwidth, max, min, mix, mod, mx_noise_float, mx_noise_vec3, normalLocal, normalView, positionLocal, pow, select, sin, smoothstep, step, time, transformedNormalView, uniform, uv, varying, vec2, vec3, vec4, vertexIndex } from "three/tsl"
import * as THREE from "three/webgpu"

import {scene} from '@/world/scene'

export default function PlaneTrail(){

  const seed = Math.random() * 113.321

  const segNum = 100
  const segVertexNum = (segNum + 1) * 2

  const geo = new THREE.PlaneGeometry(1,1,segNum,1)

  const mat = new THREE.MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    wireframe: false,
    transparent: true
  })

  const vCol = varying(vec3(0))

  mat.positionNode = Fn(() => {
    const verIdx = float(vertexIndex)

    const segVerIdx01 = mod(verIdx, segVertexNum).div(segVertexNum)
    const side = select(vertexIndex.greaterThan(segVertexNum), 1, -1)

    const progress = segVerIdx01.mul(1).add(time)

    const p = mx_noise_vec3(vec2(seed, progress).add(seed)).mul(20)

    vCol.assign(sin(vec3(3,2,1).add(seed)).mul(.5).add(.5))
    
    return positionLocal.add(p)

  })()

  mat.colorNode = Fn(() => {
    const line = smoothstep(.2, .1, abs(uv().y.sub(.5)))
    const fadeMask = smoothstep(.5, 0, abs(uv().x.sub(.5)))
    line.mulAssign(fadeMask)

    return vec4(vCol.mul(line), line)
  })()

  const mesh = new THREE.Mesh(geo, mat)

  scene.add(mesh)
}