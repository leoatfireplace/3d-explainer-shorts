// Explainer engine: an object built from named parts. Beats move, cut, ghost, turn and label those parts.
import { THREE, scene, renderer, open3d, light, aim, screen } from './three_base.js';
const parts = new Map(), flows = [], V = a => new THREE.Vector3(...a);
const FINISH = { plastic: { roughness: .45, metalness: 0 }, metal: { roughness: .32, metalness: .35 }, rubber: { roughness: .95, metalness: 0 }, glass: { roughness: .08, metalness: 0, transparent: true, opacity: .3, depthWrite: false }, paper: { roughness: 1, metalness: 0 }, liquid: { roughness: .15, metalness: 0 }, glow: { roughness: 1, metalness: 0, emissiveIntensity: 1 } };
function shape(p) {
  const s = p.size || [1, 1, 1], n = 56;
  switch (p.shape) {
    case 'box': { const [w, h, d] = s, r = Math.min(p.round ?? Math.min(w, h, d) * .12, w / 2, h / 2), o = new THREE.Shape(); o.moveTo(-w / 2 + r, -h / 2); o.lineTo(w / 2 - r, -h / 2); o.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); o.lineTo(w / 2, h / 2 - r); o.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); o.lineTo(-w / 2 + r, h / 2); o.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); o.lineTo(-w / 2, -h / 2 + r); o.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const e = new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: false, curveSegments: 8 }); e.translate(0, 0, -d / 2); return e; }
    case 'cylinder': return new THREE.CylinderGeometry(s[1] ?? s[0], s[0], s[2] ?? 1, n); // [radius bottom, radius top, height]
    case 'sphere': return new THREE.SphereGeometry(s[0], n, 40);
    case 'ring': return new THREE.TorusGeometry(s[0], s[1], 24, 72); // [radius, thickness]
    case 'pipe': { const [r, wall, h] = s; return new THREE.LatheGeometry([[r - wall, -h / 2], [r, -h / 2], [r, h / 2], [r - wall, h / 2], [r - wall, -h / 2]].map(a => new THREE.Vector2(...a)), n); } // [radius, wall, height]
    case 'turned': return new THREE.LatheGeometry(p.points.map(a => new THREE.Vector2(...a)), n); // outline [radius, height], closed by repeating the first point
    case 'spring': { const [r, wire, h, turns = 6] = s, c = new (class extends THREE.Curve { getPoint(t) { const a = t * turns * 2 * Math.PI; return new THREE.Vector3(Math.cos(a) * r, (t - .5) * h, Math.sin(a) * r); } })(); return new THREE.TubeGeometry(c, turns * 24, wire, 10); }
    case 'gear': { const [r, d, teeth = 12, hole = r * .25] = s, o = new THREE.Shape(); for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * 2 * Math.PI, q = i % 4 < 2 ? r : r * .82; o[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } o.closePath(); const c = new THREE.Path(); c.absarc(0, 0, hole, 0, 7); o.holes.push(c); const e = new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: false, curveSegments: 24 }); e.translate(0, 0, -d / 2); return e; } // [radius, depth, teeth, hole]
    case 'tube': return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.points.map(V)), 90, s[0], 20);
    case 'plate': { const o = new THREE.Shape(p.points.map(a => new THREE.Vector2(...a))), e = new THREE.ExtrudeGeometry(o, { depth: s[0], bevelEnabled: false }); e.translate(0, 0, -s[0] / 2); return e; } // flat outline [x, y], size [thickness]
  } throw new Error(`part "${p.id}": shape "${p.shape}" is not one of box, cylinder, sphere, ring, pipe, turned, spring, gear, tube, plate`);
}
const need = (id, b) => { if (!parts.has(id)) throw new Error(`beat ${b.i + 1} uses part "${id}", the object has ${[...parts.keys()].join(', ')}`); return parts.get(id); };
async function setup(st, secs, w, h) {
  await begin(st, secs, w, h); const sky = { night: '#1a2a5c', paper: '#e9e2d2', dusk: '#3a4056' }[st.look || 'night'];
  open3d(sky, st.floor === false ? null : sky); if (!st.object?.length) throw new Error('the story needs "object", a list of parts');
  for (const p of st.object) {
    if (!p.id || parts.has(p.id)) throw new Error(`every part needs its own "id" (${p.id || 'missing'})`);
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e4), f = FINISH[p.finish || 'plastic']; if (!f) throw new Error(`part "${p.id}": finish is one of ${Object.keys(FINISH).join(', ')}`);
    const m = new THREE.MeshStandardMaterial({ color: hue(p.color, 'steel'), side: THREE.DoubleSide, clippingPlanes: [plane], clipShadows: true, ...f }); if (p.finish === 'glow') m.emissive = m.color;
    const mesh = new THREE.Mesh(shape(p), m), hold = new THREE.Group(); mesh.castShadow = p.finish !== 'glass'; mesh.receiveShadow = true; hold.add(mesh); const rot = (p.rot || [0, 0, 0]).map(a => a * Math.PI / 180); mesh.rotation.set(...rot); scene.add(hold);
    mesh.geometry.computeBoundingBox(); parts.set(p.id, { p, m, mesh, hold, plane, at: V(p.at || [0, 0, 0]), alpha: m.opacity, base: m.color.clone(), keys: [] });
  }
  // what holds at the end of every beat: these stay until a later beat changes them
  let now = Object.fromEntries([...parts.keys()].map(id => [id, { move: [0, 0, 0], alpha: st.object.find(p => p.id === id).hidden ? 0 : 1, cut: 0, glow: 0 }]));
  for (const b of beats) {
    now = structuredClone(now); for (const id in now) now[id].glow = 0;
    if (b.reset) for (const id in now) Object.assign(now[id], { move: [0, 0, 0], cut: 0, alpha: 1 });
    for (const id in b.move || {}) { need(id, b); now[id].move = b.move[id]; }
    for (const id of b.cut || []) { need(id, b); now[id].cut = 1; } for (const id of b.whole || []) { need(id, b); now[id].cut = 0; }
    for (const id of b.ghost || []) { need(id, b); now[id].alpha = .16; } for (const id of b.solid || []) { need(id, b); now[id].alpha = 1; } for (const id of b.hide || []) { need(id, b); now[id].alpha = 0; }
    for (const id of b.glow || []) { need(id, b); now[id].glow = 1; } for (const id in b.turn || {}) need(id, b); for (const id in b.label || {}) need(id, b);
    b.end = now; b.camNow = { ...(beats[b.i - 1]?.camNow || {}), orbit: 0, ...(b.cam || {}) }; if (typeof b.camNow.look === 'string') { const q = need(b.camNow.look, b); b.camNow.look = q.at.clone().add(V(now[q.p.id].move)).toArray(); }
    for (const f of b.flow || []) { if (!(f.points?.length > 1)) throw new Error(`flow in beat ${b.i + 1} needs 2 or more points`); const n = f.count || 26, mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(f.size || .1, 14, 10), new THREE.MeshStandardMaterial({ color: hue(f.color, 'blue'), roughness: .3 }), n); mesh.frustumCulled = false; scene.add(mesh); flows.push({ f, b, n, mesh, curve: new THREE.CatmullRomCurve3(f.points.map(V)) }); }
  }
}
const M4 = new THREE.Matrix4();
function shot(t) {
  t = Math.min(t, total - 1e-3); const b = beatAt(t), prev = beats[b.i - 1]?.end || Object.fromEntries([...parts.keys()].map(id => [id, { ...b.end[id], glow: 0 }])), k = ease(seg(t, b.t0 + .1, b.t0 + Math.min(1.3, b.sec * .6)));
  for (const [id, q] of parts) {
    const a = prev[id], z = b.end[id], pos = [0, 1, 2].map(i => lerp(a.move[i], z.move[i], k)), alpha = lerp(a.alpha, z.alpha, k), cut = lerp(a.cut, z.cut, k), glow = z.glow ? .35 + .3 * Math.sin((t - b.t0) * 5) : 0;
    q.hold.position.copy(q.at).add(V(pos)); q.hold.rotation.set(0, 0, 0);
    for (const x of beats) if (x.turn?.[id] && t > x.t0) { const { axis = 'y', speed = 90 } = x.turn[id], run = Math.min(t - x.t0, x.sec); q.hold.rotation[axis] += run * speed * Math.PI / 180; }
    q.hold.visible = alpha > .01; q.m.transparent = alpha < .99 || q.alpha < 1; q.m.opacity = q.alpha * alpha; q.m.depthWrite = q.m.opacity > .5; q.mesh.castShadow = q.m.opacity > .5;
    const r = q.mesh.geometry.boundingBox.getSize(new THREE.Vector3()).length(); q.plane.constant = cut < .01 ? 1e4 : q.hold.position.z + lerp(r / 2, 0, cut); if (q.p.finish !== 'glow') { q.m.emissive.set('#ffb000'); q.m.emissiveIntensity = glow * k; }
  }
  for (const { f, b: x, n, mesh, curve } of flows) { mesh.visible = x === b; if (x !== b) continue; for (let i = 0; i < n; i++) { const u = (i / n + (t - b.t0) * (f.speed || .35)) % 1, p = curve.getPoint(u), s = Math.min(1, u * 8, (1 - u) * 8) * k; M4.makeScale(s, s, s).setPosition(p); mesh.setMatrixAt(i, M4); } mesh.instanceMatrix.needsUpdate = true; }
  const v = aim(t, { az: 30, el: 18, dist: 12, look: [0, 0, 0] }); light(...v.look, Math.max(v.dist * .75, story.shadow || 0)); renderer.render(scene, cameraRef()); g.drawImage(renderer.domElement, 0, 0, W, H);
  const names = Object.entries(b.label || {}); names.forEach(([id, text], i) => {
    const q = parts.get(id), box = new THREE.Box3().setFromObject(q.hold), c = q.p.label ? q.at.clone().add(V(b.end[id].move)).add(V(q.p.label)) : box.getCenter(new THREE.Vector3()), p = screen(c), a = pop(seg(t, b.t0 + .7 + i * .25, b.t0 + 1.05 + i * .25)); if (a <= 0 || !p.on) return;
    const side = names.length > 1 ? (i % 2 ? 1 : -1) : p.x > W / 2 ? -1 : 1, x = W / 2 + side * W * .3, y = clamp(p.y, H * .17, H * .68); g.save(); g.globalAlpha = Math.min(1, a); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.strokeStyle = '#14161f'; g.lineWidth = 12 * S; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5 * S; g.stroke(); g.fillStyle = HUE.orange; g.beginPath(); g.arc(p.x, p.y, 11 * S, 0, 7); g.fill(); g.stroke(); chip(text, x, y); g.restore(); });
  header(t); captions(t); return out.toDataURL('image/jpeg', .92);
}
import * as TB from './three_base.js'; const cameraRef = () => TB.cam;
window.shot = shot; window.setup = setup;
