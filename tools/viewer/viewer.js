// 3D viewer for the model pages. Opens viewer/?model=NAME and reads that model's viewer.json and model.glb.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const $ = id => document.getElementById(id);
const slug = new URLSearchParams(location.search).get('model') || '';

function fail(text) { $('message').textContent = text; $('message').hidden = false; $('bar').hidden = true; }

async function start() {
  if (!/^[a-z0-9-]+$/.test(slug)) return fail('No model was chosen.');
  const base = `../models/${slug}/`;
  const reply = await fetch(base + 'viewer.json');
  if (!reply.ok) return fail('This model could not be found.');
  const info = await reply.json();
  document.title = info.title;
  $('stage').setAttribute('aria-label', `3D view of ${info.title}`);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true }); }
  catch { return fail('3D graphics are not available in this browser.'); }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;
  $('stage').append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 6);
  scene.add(key);

  const gltf = await new GLTFLoader().loadAsync(base + 'model.glb');
  const root = gltf.scene;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3()).length();
  root.position.sub(box.getCenter(new THREE.Vector3()));
  scene.add(root);
  root.updateMatrixWorld(true);

  // The model is drawn in mm with Z up. "frame" is that space, below the file's own scale and turn.
  const frame = root.getObjectByName('model');
  const plane = new THREE.Plane();
  const setPlane = () => {
    const at = frame.localToWorld(new THREE.Vector3());
    const to = frame.localToWorld(new THREE.Vector3(0, 1, 0));
    plane.setFromNormalAndCoplanarPoint(to.sub(at).normalize(), at);
  };
  setPlane();

  const parts = info.parts.map((part, i) => {
    const mesh = frame.getObjectByName(part.name);
    const home = mesh.position.clone();
    mesh.material = mesh.material.clone();
    mesh.renderOrder = 100;
    // The cut face is filled where the plane lies inside the part, counted in the stencil buffer.
    const count = new THREE.Group();
    for (const [side, op] of [[THREE.BackSide, THREE.IncrementWrapStencilOp], [THREE.FrontSide, THREE.DecrementWrapStencilOp]]) {
      const m = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({
        side, colorWrite: false, depthWrite: false, depthTest: false, clippingPlanes: [plane],
        stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op }));
      m.renderOrder = i * 2 + 1;
      count.add(m);
    }
    mesh.add(count);
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(size * 4, size * 4), new THREE.MeshBasicMaterial({
      color: new THREE.Color(part.cut || '#c9cfd4'), toneMapped: false, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc,
      stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp }));
    cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), plane.normal);
    cap.position.copy(plane.normal).multiplyScalar(-plane.constant);
    cap.renderOrder = i * 2 + 2;
    cap.onAfterRender = r => r.clearStencil();
    scene.add(cap);
    return { ...part, mesh, home, count, cap };
  });

  const camera = new THREE.PerspectiveCamera(30, 1, size / 100, size * 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  renderer.domElement.style.touchAction = 'pan-y'; // a phone can scroll past the model; turn it sideways
  controls.enableZoom = false; // so that a page can still be scrolled over the model
  const from = new THREE.Vector3(...(info.from || [0.55, 0.35, 1])).normalize();
  let cut = !!info.cut, apart = 0, dirty = true, wanted = 1;

  function place() {
    for (const p of parts) {
      const [x, y, z] = p.apart || [0, 0, 0];
      p.mesh.position.set(p.home.x + x * apart, p.home.y + y * apart, p.home.z + z * apart);
      const shown = p.mesh.visible;
      p.mesh.material.clippingPlanes = cut ? [plane] : [];
      p.mesh.material.side = THREE.FrontSide;
      p.count.visible = cut;
      p.cap.visible = cut && shown;
    }
    dirty = true;
  }
  function fit() {
    const w = innerWidth, h = Math.max(160, innerHeight - $('bar').offsetHeight);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const b = new THREE.Box3();
    for (const p of parts) if (p.mesh.visible) { p.mesh.updateWorldMatrix(true, false); b.union(new THREE.Box3().setFromBufferAttribute(p.mesh.geometry.attributes.position).applyMatrix4(p.mesh.matrixWorld)); }
    if (b.isEmpty()) return;
    const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const tan = Math.tan(THREE.MathUtils.degToRad(15));
    const need = Math.max(s.y / 2 / tan, s.x / 2 / tan / camera.aspect) * 1.22 + s.z / 2;
    const dir = camera.position.clone().sub(controls.target);
    if (dir.lengthSq() < 1e-12) dir.copy(from);
    controls.target.copy(c);
    camera.position.copy(c).addScaledVector(dir.normalize(), need * wanted);
    controls.update();
    dirty = true;
  }

  const press = (id, on) => $(id).setAttribute('aria-pressed', on);
  $('cut').onclick = () => { cut = !cut; press('cut', cut); place(); };
  $('apart').onclick = () => {
    const to = apart > 0.5 ? 0 : 1, a = apart, t0 = performance.now(), span = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700;
    press('apart', to === 1);
    const step = t => { const k = Math.min(1, (t - t0) / span); apart = a + (to - a) * (1 - (1 - k) ** 3); place(); fit(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  $('nearer').onclick = () => { wanted = Math.max(0.35, wanted / 1.25); fit(); };
  $('further').onclick = () => { wanted = Math.min(2, wanted * 1.25); fit(); };
  $('reset').onclick = () => { wanted = 1; camera.position.copy(controls.target); fit(); };
  for (const p of parts) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'true');
    const dot = document.createElement('i');
    dot.style.background = p.dot || p.cut || '#c9cfd4';
    b.append(dot, p.label);
    b.title = `Show or hide: ${p.label}`;
    b.onclick = () => { p.mesh.visible = !p.mesh.visible; b.setAttribute('aria-pressed', p.mesh.visible); place(); };
    $('parts').append(b);
  }
  if (!parts.some(p => p.apart)) $('apart').hidden = true;
  press('cut', cut);
  controls.addEventListener('change', () => { dirty = true; });
  addEventListener('resize', fit);
  $('bar').hidden = false;
  place(); fit();
  $('message').hidden = true;
  renderer.setAnimationLoop(() => { controls.update(); if (dirty) { dirty = false; renderer.render(scene, camera); } });
}
start().catch(e => { console.error(e); fail('The 3D model could not be loaded.'); });
