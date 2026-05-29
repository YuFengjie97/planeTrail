import { abs, attribute, cos, cross, dot, float, floor, Fn, fwidth, instancedArray, instanceIndex, max,
  min, mix, mod, mx_noise_float, mx_noise_vec3, normalLocal,
  normalView, PI, positionLocal, pow, select, sin, smoothstep, step, time,
  transformedNormalView, uniform, uv, varying, 
  vec2, vec3, vec4, vertexIndex } from "three/tsl"
import * as THREE from "three/webgpu"

import {scene, renderer} from '@/world/scene'
import { emitter } from "@/utils/emitter"

export default function PlaneTrail2(){

  const seed = Math.random() * 113.321

  const segNum = 2000
  const segVertexNum = (segNum + 1)

  // @range: { min: 0.01, max: 20, step: 0.01 }
  const range = uniform(10)
  // @range: { min: 0.01, max: 2, step: 0.01 }
  const pathScale = uniform(.5)
  // @range: { min: 0.01, max: 1, step: 0.01 }
  const ribbonWidth = uniform(.3)
  // @range: { min: 0.01, max: 5, step: 0.01 }
  const speed = uniform(1)
  // @range: { min: 0.01, max: 10, step: 0.01 }
  const norScale = uniform(.5)
  // @range: { min: 0.01, max: 4, step: 0.01 }
  const colScale = uniform(1)

  const geo = new THREE.PlaneGeometry(1,1,segNum,1)
  console.log(geo);
  

  const mat = new THREE.MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    wireframe: false,
    transparent: true
  })


  const posBuffer = instancedArray(segVertexNum, 'vec3')
  const norBuffer = instancedArray(segVertexNum, 'vec3')
  const tanBuffer = instancedArray(segVertexNum, 'vec3')

  const vCol = varying(vec3(0))

  mat.positionNode = Fn(() => {
    const verIdx = float(vertexIndex)
    const side = select(verIdx.div(segVertexNum).greaterThan(1), 1, -1)
    const segIdx = mod(verIdx, segVertexNum)

    const pos = posBuffer.element(segIdx)
    const nor = norBuffer.element(segIdx)
    const tan = tanBuffer.element(segIdx)

    const biTan = cross(tan, nor).normalize()

    const posSide = pos.add(biTan.mul(side).mul(ribbonWidth))


    vCol.assign(
      sin(vec3(3,2,1)
              .add(dot(norBuffer.element(segIdx), vec3(colScale)))
              // .add(float(segIdx).mul(.04))
      ).mul(.5).add(.5)
    )

    return (posSide)
  })()

  mat.normalNode = Fn(() => {
    const verIdx = float(vertexIndex)
    const segIdx = mod(verIdx, segVertexNum)
    const nor = norBuffer.element(segIdx)

    return nor
  })()



  mat.colorNode = Fn(() => {
    // const line = smoothstep(.2, .1, abs(uv().y.sub(.5)))
    // const fadeMask = smoothstep(.5, 0, abs(uv().x.sub(.5)))
    // line.mulAssign(fadeMask)

    // return vec4(vCol.mul(line), line)
    

    return vCol
  })()


  const getPosByPath = Fn(([progress]: [THREE.Node<'float'>]) => {
    const n1 =  mx_noise_vec3(progress.mul(pathScale).mul(.01).add(time.mul(speed)).add(seed)).mul(range)
    const n2 =  mx_noise_vec3(progress.mul(pathScale).mul(.01).add(time.mul(speed)).add(seed).add(11.23)).mul(range)

    return mix(n1, n2, .5)

    return vec3(
      sin(progress.mul(pathScale).mul(.01).add(time)),
      cos(progress.mul(pathScale).mul(.01).add(time)),
      sin(progress.mul(2).mul(pathScale).mul(.01).add(time).add(11.23)),
    ).mul(range)
  })

  const compute = Fn(() => {
    const idx = float(instanceIndex)
    const progress = idx
    const pos = getPosByPath(progress)
    const posPre = getPosByPath(progress.sub(1))

    posBuffer.element(instanceIndex).assign(pos)

    const tangent = posPre.sub(pos).normalize()
    tanBuffer.element(instanceIndex).assign(tangent)

    // const rndV = sin(mx_noise_vec3(idx.mul(norScale).mul(.01).add(seed)).mul(PI)).normalize()
    // const rndV = vec3(
    //   sin(idx.mul(norScale).mul(.01)),
    //   sin(idx.mul(norScale).mul(.01).add(13.45)),
    //   sin(idx.mul(norScale).mul(.01).add(44.83)),
    // ).normalize()
    const rndV = vec3(.3,-.3,.3).normalize()

    const biTan = cross(tangent, rndV).normalize()
    const nor = cross(tangent, biTan).normalize()

    norBuffer.element(instanceIndex).assign(nor)
  })().compute(segVertexNum)


  emitter.on('animate', () => {
    renderer.compute(compute)
  })


  const mesh = new THREE.Mesh(geo, mat)

  scene.add(mesh)
}