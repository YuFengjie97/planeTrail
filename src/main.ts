import './style.css'
import { initScene, scene, camera } from './world/scene'
import * as THREE from 'three'
import {setEnv} from './world/envMap'
import { setLight } from './world/light'
import PlaneTrail from './world/planeTrail'
import PlaneTrails from './world/planeTrails'
import PlaneTrail2 from './world/planeTrail2'



(async() => {
  await initScene()
  camera.position.set(0,1,10)

  const axesHelper = new THREE.AxesHelper(10)
  scene.add(axesHelper)

  setLight()
  setEnv()

  PlaneTrail2()
  // PlaneTrails()
})()