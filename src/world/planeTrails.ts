import { abs, attribute, dot, float, Fn, fwidth, instancedArray, instanceIndex, max, min, mix, mod, mx_noise_float, mx_noise_vec3, normalLocal, normalView, positionLocal, pow, select, sin, smoothstep, step, time, transformedNormalView, uniform, uv, varying, vec2, vec3, vec4, vertexIndex } from "three/tsl"
import * as THREE from "three/webgpu"

import {scene} from '@/world/scene'

export default function PlaneTrails(){
  const COUNT = 100
  const segNum = 100
  const segVertexNum = (segNum + 1) * 2
  const vertexCount = segVertexNum * COUNT

  const geo = new THREE.PlaneGeometry(1,1,segNum,1)
  const mat = new THREE.MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    wireframe: false,
    transparent: true
  })


  const posBuffer = instancedArray(vertexCount, 'vec3')

  const vCol = varying(vec3(0))

  mat.positionNode = Fn(() => {
    const idx = float(instanceIndex)
    const vdx = float(vertexIndex)
    const pos = 

    vCol.assign(sin(vec3(3,2,1).add(idx.mul(.45))).mul(.5).add(.5))

    return positionLocal.add(pos)
  })()

  mat.colorNode = Fn(() => {
    const line = smoothstep(.2, .1, abs(uv().y.sub(.5)))
    const fadeMask = smoothstep(.5, 0, abs(uv().x.sub(.5)))
    line.mulAssign(fadeMask)

    return vec4(vCol.mul(line), line)
  })()

  const mesh = new THREE.InstancedMesh(geo, mat, COUNT)

  scene.add(mesh)
}