// Shared props for this short. Original geometry drawn in code (no third-party assets).
import { THREE, canvasTex, box, mat } from '../engine.js';

// A wall clock with a drawn face and two hands. Faces +z. Animatable with userData.setTime(h, m).
export function wallClock({ r = 0.3, h = 3, m = 0 } = {}) {
  const g = new THREE.Group();
  const faceTex = canvasTex(256, 256, (x, w, hh) => {
    x.fillStyle = '#efe6d2'; x.beginPath(); x.arc(w / 2, hh / 2, w / 2 - 3, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#101014'; x.lineWidth = 9; x.beginPath(); x.arc(w / 2, hh / 2, w / 2 - 6, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#101014'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 30px Inter, Arial';
    for (let i = 1; i <= 12; i++) {
      const a = i / 12 * Math.PI * 2;
      x.fillText(String(i), w / 2 + Math.sin(a) * w * 0.36, hh / 2 - Math.cos(a) * hh * 0.36);
    }
  }, { nearest: false });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 36), mat(0x101014));
  back.rotation.x = Math.PI / 2; g.add(back);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 44), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.9 }));
  face.position.z = 0.032; g.add(face);
  const hour = new THREE.Group(), minute = new THREE.Group();
  hour.position.z = 0.05; minute.position.z = 0.052;
  const hm = new THREE.Mesh(new THREE.BoxGeometry(0.03, r * 0.5, 0.014), mat(0x101014)); hm.position.y = r * 0.25; hour.add(hm);
  const mm = new THREE.Mesh(new THREE.BoxGeometry(0.02, r * 0.76, 0.014), mat(0x101014)); mm.position.y = r * 0.38; minute.add(mm);
  g.add(hour, minute);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 14), mat(0xb8903c)); cap.rotation.x = Math.PI / 2; cap.position.z = 0.06; g.add(cap);
  g.userData.setTime = (hh, mi) => { hour.rotation.z = -((hh % 12) + mi / 60) / 12 * Math.PI * 2; minute.rotation.z = -(mi / 60) * Math.PI * 2; };
  g.userData.setTime(h, m);
  g.traverse((o) => { o.userData.noCheck = true; });
  return g;
}

// A pale patch left on a wall where a clock used to hang.
export function barePatch(S, x, y, z, size = 0.62) {
  const p = box(size, size, 0.02, mat(0x1b2740), x, y, z, S.scene);
  p.userData.noCheck = true;
  return p;
}