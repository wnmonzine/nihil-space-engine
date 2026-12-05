import {sailDeployment} from './sail-deployment.js';
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

const canvas = document.querySelector('#spacecraft');
const equipment = document.querySelector('#equipment');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101923);
scene.add(new THREE.HemisphereLight(0xe3f4ff, 0x8995a0, 2.5));
const light = new THREE.DirectionalLight(0xfff2db, 3);
light.position.set(-4, 8, 6);
scene.add(light);
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
const controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.minDistance = 3;
controls.maxDistance = 50;
const render = () => renderer.render(scene, camera);
controls.addEventListener('change', render);
const { scene: spacecraft } = await new GLTFLoader().loadAsync('./sabia-1.glb');
scene.add(spacecraft);
const meshes = [];
spacecraft.traverse(object => {
  if (!object.isMesh) return;
  let owner = object;
  while (owner && !owner.userData.subsystem) owner = owner.parent;
  object.userData.subsystem = owner?.userData.subsystem;
  object.material = object.material.clone();
  meshes.push(object);
});
const bounds = new THREE.Box3().setFromObject(spacecraft);
bounds.getCenter(controls.target);
camera.position.copy(controls.target).add(new THREE.Vector3(3, 9, 12));
controls.update();
function resize() {
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.38, 0.60 / camera.aspect)));
  camera.updateProjectionMatrix();
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  render();
}
new ResizeObserver(resize).observe(canvas);
function highlight() {
  const selectedColor = canvas.dataset.reduced === 'true' ? 0xbf642b : 0x367d71;
  for (const mesh of meshes) {
    mesh.material.emissive.setHex(mesh.userData.subsystem === equipment.value ? selectedColor : 0);
  }
  render();
}
canvas.addEventListener('equipmentstate', highlight);
const ray = new THREE.Raycaster();
let start;
canvas.addEventListener('pointerdown', event => { start = [event.clientX, event.clientY]; });
canvas.addEventListener('pointerup', event => {
  if (!start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5) return;
  const rect = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(
    2 * (event.clientX - rect.left) / rect.width - 1,
    1 - 2 * (event.clientY - rect.top) / rect.height
  ), camera);
  const part = ray.intersectObjects(meshes, false)[0]?.object.userData.subsystem;
  if (part) {
    equipment.value = part;
    equipment.dispatchEvent(new Event('change'));
  }
});
const slider = document.querySelector('#deploy-position');
const replay = document.querySelector('#deploy-replay');
const percent = document.querySelector('#deploy-percent');
const deployment = sailDeployment(spacecraft, progress => {
  const value = Math.round(progress * 100);
  slider.value = value;
  percent.value = value + '%';
  render();
});
slider.disabled = replay.disabled = false;
slider.oninput = () => deployment.seek(slider.valueAsNumber / 100);
replay.onclick = () => deployment.play();
resize();
highlight();
document.querySelector('#model-status').hidden = true;
