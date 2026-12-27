// 3D 장면: 스크롤에 맞춰 넘어가는 다이어리, 복슬이, 구름과 하늘
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const INK = 0x4b1f2e, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

export async function start() {
  const canvas = document.querySelector('#world'), gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80); cam.position.z = 11;
  scene.add(new T.HemisphereLight(0xffffff, 0xffd0dc, 2.1));
  const sun = new T.DirectionalLight(0xfff4e6, 2.3); sun.position.set(-4, 7, 9); sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth > 860 ? 2048 : 1024); sun.shadow.radius = 5; sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 24 }); scene.add(sun);

  /* 그림책 느낌: 세 단계 명암과 진한 테두리 */
  const steps = new T.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, T.RedFormat); steps.needsUpdate = true;
  const mats = {}, toon = c => mats[c] ||= new T.MeshToonMaterial({ color: c, gradientMap: steps });
  const line = w => mats['l' + w] ||= Object.assign(new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), { onBeforeCompile: s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); }, customProgramCacheKey: () => 'l' + w });
  function put(parent, geo, color, pos = [0, 0, 0], { scale, rot, w = .03, shadow = true } = {}) {
    const m = new T.Mesh(geo, color.isMaterial ? color : toon(color)); m.position.set(...pos); if (scale) m.scale.set(...scale); if (rot) m.rotation.set(...rot);
    m.castShadow = shadow; m.receiveShadow = true; if (w) m.add(new T.Mesh(geo, line(w))); parent.add(m); return m;
  }
  const ball = (r, n = 24) => new T.SphereGeometry(r, n, Math.round(n * .7));

  /* 그림 */
  const loader = new T.TextureLoader(), max = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const tex = async n => { const t = await loader.loadAsync(`img/${n}.webp`); t.colorSpace = T.SRGBColorSpace; t.anisotropy = max; return t; };
  const stickers = ['cherry', 'star', 'tulip', 'ribbon', 'daisy', 'heart', 'butterfly', 'rainbow', 'moon', 'clover'];
  const names = ['one', 'diary', 'board', 'deco', 'recap', 'year', 'rhythm', 'month', 'phone', 's_sh1', ...stickers.map(x => 's_' + x)];
  const [pics] = await Promise.all([Promise.all(names.map(tex)), document.fonts.load('60px Jua', '복슬 다이어리').catch(() => 0)]);
  const pic = Object.fromEntries(names.map((n, i) => [n, pics[i]]));

  /* 하늘 */
  const sky = { a: { value: new T.Color() }, b: { value: new T.Color() }, t: { value: 0 }, at: { value: new T.Vector2(.68, .5) }, ray: { value: 1 }, r: { value: 1 } };
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: sky, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 v;uniform vec3 a,b;uniform float t,ray,r;uniform vec2 at;
    void main(){vec2 d=(v-at)*vec2(r,1.);float l=length(d),k=smoothstep(-.12,.12,sin(atan(d.y,d.x)*14.+t*.05));vec3 c=mix(b,a,smoothstep(.0,.95,v.y));c=mix(c,vec3(1.),k*ray*.26*smoothstep(1.5,.1,l));c=mix(c,vec3(1.,.97,.93),ray*.5*smoothstep(.62,.0,l));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); back.renderOrder = -9; back.frustumCulled = false; scene.add(back);
  /*             위, 아래, 구름 */
  const mood = [[0xff9db7, 0xffe0d6, 0xfff3f3], [0xffcf6e, 0xffefc9, 0xfffaea], [0x7fcdf2, 0xd9f3fb, 0xffffff], [0xffa9a0, 0xffe4cf, 0xfff5ee], [0xf59ac4, 0xffdfe9, 0xfff3f8], [0xa9b4f5, 0xe6e2ff, 0xf8f6ff], [0x78cdf0, 0xdff5ef, 0xffffff], [0x3b1140, 0xb63a68, 0xe58aa6]].map(x => x.map(c => new T.Color(c)));

  const blush = new T.Color(0xffc3d3);
  /* 구름 */
  const cloud = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: steps }), dummy = new T.Object3D(); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function puffs(list, mat, geo = ball(1, 20)) { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, r, q = r], i) => { dummy.position.set(x, y, z); dummy.scale.set(r, q, r); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.computeBoundingSphere(); return m; }
  const seas = [[-9, -4.6, 1.5, 30], [-5, -3.95, 1.1, 30], [-1.6, -3.45, .75, 30]].map(([z, y, r, n]) => { const m = puffs(Array.from({ length: n }, (_, i) => [(i - n / 2) * r * .92 + rnd() * .3, y + rnd() * r * .42, z + rnd() * .8, r * (.8 + rnd() * .45)]), cloud); scene.add(m); return m; });
  const drift = [[-5.6, 2.5, -5, .75], [5.8, 3.1, -7, .95], [-1.2, 3.7, -9, .8], [6.4, -.6, -6, .7], [-6.8, -.9, -7, .9]].map(([x, y, z, s]) => { const m = puffs([[0, 0, 0, .8], [.85, -.12, .1, .6], [-.85, -.1, 0, .62], [.35, .38, -.1, .6], [-.35, .28, .1, .55], [1.45, -.28, 0, .36], [-1.45, -.26, 0, .38]], cloud); m.position.set(x, y, z); m.scale.setScalar(s); m.userData = { x, y }; scene.add(m); return m; });

  /* 무지개와 달 */
  const bow = new T.Group(); [0xf2576f, 0xffa552, 0xffdb5c, 0x86d69b, 0x74c4f0, 0xb79bea].forEach((c, i) => { const m = new T.Mesh(new T.TorusGeometry(7 - i * .36, .19, 10, 70, Math.PI), new T.MeshBasicMaterial({ color: c })); bow.add(m); }); bow.position.set(1.5, -4.4, -10); scene.add(bow);
  const moon = new T.Group(); put(moon, ball(1.5, 40), new T.MeshBasicMaterial({ color: 0xfff0c2 }), [0, 0, 0], { w: 0, shadow: false }); for (const [x, y, r] of [[-.5, .4, .28], [.45, -.2, .36], [-.2, -.65, .2]]) { const m = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: 0xffdf96 })); m.position.set(x, y, 1.52); moon.add(m); } scene.add(moon);
  const starAt = new Float32Array(260 * 3).map((_, i) => [(rnd() - .5) * 34, rnd() * 13 - 3, -13][i % 3]), starGeo = new T.BufferGeometry(); starGeo.setAttribute('position', new T.BufferAttribute(starAt, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64; { const c = dot.getContext('2d'); c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : 31; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); }
  const stars = new T.Points(starGeo, new T.PointsMaterial({ map: new T.CanvasTexture(dot), size: .24, transparent: true, depthWrite: false, color: 0xfff3cf })); scene.add(stars);

  /* 떠다니는 스티커 */
  const flying = stickers.map((n, i) => { const g = new T.Group(), geo = new T.PlaneGeometry(1, 1), m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: pic['s_' + n], transparent: true, alphaTest: .4, side: T.DoubleSide })); g.add(m); scene.add(g); g.userData = { a: i / stickers.length * Math.PI * 2, r: 2.7 + (i % 3) * .5, z: -1.6 + (i % 4) * .55, s: .52 + (i % 3) * .13 }; return g; });
  const petals = new T.InstancedMesh(new T.CircleGeometry(.055, 7), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: .85 }), 70), fall = Array.from({ length: 70 }, () => [(rnd() - .5) * 13, rnd() * 8, rnd() * 4 - 6, rnd() * 6]); petals.frustumCulled = false; scene.add(petals);

  /* 다이어리 */
  const W = 2, H = 3.12, book = new T.Group(), RED = 0xe6324b; scene.add(book);
  const paper = (map, side = T.FrontSide) => { if (side === T.BackSide) { map.wrapS = T.RepeatWrapping; map.repeat.x = -1; } return new T.MeshLambertMaterial({ map, side, color: 0x505050, emissive: 0xe4e4e4, emissiveMap: map }); };
  const cover = new RoundedBoxGeometry(W + .2, H + .26, .1, 4, .05), block = new T.BoxGeometry(W - .05, H, .105);
  put(book, cover, RED, [W / 2 + .06, 0, -.2], { w: .035 }); put(book, block, 0xfff6ee, [W / 2 + .07, 0, -.098], { w: 0 });
  const last = put(book, new T.PlaneGeometry(W - .05, H), paper(pic.month), [W / 2 + .07, 0, -.044], { w: 0, shadow: false }); last.name = 'page';
  const lid = new T.Group(); book.add(lid); put(lid, cover, RED, [W / 2 + .06, 0, .2], { w: .035 }); put(lid, block, 0xfff6ee, [W / 2 + .07, 0, .098], { w: 0 });
  put(lid, new T.PlaneGeometry(W - .05, H), paper(pic.one), [W / 2 + .07, 0, .044], { w: 0, rot: [0, Math.PI, 0], shadow: false });
  { const c = document.createElement('canvas'); c.width = 880; c.height = 1352; const x = c.getContext('2d');
    x.fillStyle = '#e6324b'; x.fillRect(0, 0, 880, 1352); x.fillStyle = '#ffffff17'; for (let i = 0; i < 880; i += 88) x.fillRect(i, 0, 44, 1352); for (let i = 0; i < 1352; i += 88) x.fillRect(0, i, 880, 44);
    x.strokeStyle = '#ffd9e0'; x.lineWidth = 7; x.setLineDash([26, 17]); x.lineCap = 'round'; x.beginPath(); x.roundRect(44, 44, 792, 1264, 46); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#fffdfa'; x.beginPath(); x.roundRect(130, 150, 620, 330, 52); x.fill(); x.strokeStyle = '#4b1f2e'; x.lineWidth = 9; x.stroke();
    x.fillStyle = '#4b1f2e'; x.textAlign = 'center'; x.font = '116px Jua, sans-serif'; x.fillText('복슬', 440, 290); x.fillText('다이어리', 440, 420); x.drawImage(pic.s_sh1.image, 150, 590, 580, 580);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = max; put(lid, new T.PlaneGeometry(W + .1, H + .16), new T.MeshToonMaterial({ map: t, gradientMap: steps }), [W / 2 + .06, 0, .2515], { w: 0, shadow: false }); }
  const N = 28, leaves = [['diary', 'board'], ['deco', 'recap'], ['year', 'rhythm']].map(([f, b], i) => {
    const geo = new T.PlaneGeometry(W - .05, H, N, 1), g = new T.Group(); g.add(new T.Mesh(geo, paper(pic[f], T.FrontSide)), new T.Mesh(geo, paper(pic[b], T.BackSide)));
    for (const m of g.children) { m.frustumCulled = false; m.receiveShadow = true; } g.children[0].castShadow = true; book.add(g);
    let was = -1; return f => { if (f === was) return; was = f; const p = geo.attributes.position, d = (W - .05) / N; let x = .045 * Math.cos(f * Math.PI), z = mix(-.034 + (2 - i) * .011, -.034 + i * .011, f) + Math.sin(f * Math.PI) * .05;
      for (let k = 0; k <= N; k++) { for (const j of [k, k + N + 1]) p.setXYZ(j, x, j > N ? -H / 2 : H / 2, z); const a = Math.PI * ease(clamp(f * 1.45 - .45 * (1 - k / N))); x += Math.cos(a) * d; z += Math.sin(a) * d; } p.needsUpdate = true; geo.computeVertexNormals(); };
  });
  const ring = new T.TorusGeometry(.19, .032, 10, 30); for (let i = 0; i < 6; i++) put(book, ring, 0xe9edf5, [0, (i - 2.5) * .5, 0], { rot: [Math.PI / 2, 0, 0], w: .016 });

  /* 휴대폰 */
  const phone = new T.Group(); scene.add(phone); put(phone, new RoundedBoxGeometry(1.56, 3.22, .17, 6, .08), INK, [0, 0, 0], { w: 0 }); put(phone, new RoundedBoxGeometry(1.64, 3.3, .13, 6, .06), 0xff9db7, [0, 0, -.03], { w: .03 });
  { const w = 1.4, h = 3.03, r = .13, s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new T.ShapeGeometry(s, 8), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: pic.phone })); m.position.z = .088; phone.add(m); }
  const lock = new T.Group(); phone.add(lock); lock.position.set(.92, -.95, .45); put(lock, new T.TorusGeometry(.2, .055, 10, 24, Math.PI), 0xe9edf5, [0, .2, 0], { w: .025 }); put(lock, new RoundedBoxGeometry(.66, .54, .26, 5, .1), 0xffcf4a, [0, -.05, 0], { w: .03 }); put(lock, ball(.075), INK, [0, -.02, .13], { w: 0 }); put(lock, new T.BoxGeometry(.05, .15, .05), INK, [0, -.1, .12], { w: 0 });

  /* 복슬이 */
  const sheep = new T.Group(), body = new T.Group(), PINK = 0xff93ae, CREAM = 0xffe9d6; scene.add(sheep); sheep.add(body);
  const wool = [[0, 0, 0, .86]]; for (let i = 0; i < 74; i++) { const y = 1 - (i + .5) / 37, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .7 && y < .55 && y > -.62) continue; wool.push([x * .8, y * .75, z * .7, .27 + (i % 3) * .02]); }
  const fur = puffs(wool, toon(PINK), ball(1, 18)); fur.castShadow = fur.receiveShadow = true; const edge = new T.InstancedMesh(fur.geometry, line(.1), wool.length); edge.instanceMatrix = fur.instanceMatrix; edge.computeBoundingSphere(); body.add(edge, fur);
  for (const s of [-1, 1]) { put(body, ball(.3), CREAM, [s * .74, .1, .62], { scale: [1, .52, .5], rot: [0, 0, s * -.32], w: .035 }); put(body, ball(.17), 0xffb3c0, [s * .76, .09, .74], { scale: [1, .5, .4], rot: [0, 0, s * -.32], w: 0, shadow: false });
    put(body, new T.CapsuleGeometry(.12, .16, 6, 16), CREAM, [s * .32, -.98, .3], { w: .035 }); put(body, ball(.09), 0xff9fb0, [s * .4, -.13, .985], { scale: [1.2, .75, .3], w: 0, shadow: false }); }
  put(body, ball(.6, 36), CREAM, [0, -.02, .6], { scale: [1, .86, .8], w: .035 });
  for (const [x, y, r] of [[-.36, .47, .2], [0, .54, .24], [.36, .47, .2]]) put(body, ball(r), PINK, [x, y, .84], { w: .03 });
  const eyes = [-1, 1].map(s => put(body, new T.TorusGeometry(.085, .024, 8, 20, Math.PI), INK, [s * .24, .03, 1.045], { w: 0, rot: [0, s * .3, 0], shadow: false }));
  { const s = new T.Shape(); s.moveTo(-.13, 0); s.lineTo(.13, 0); s.absarc(0, 0, .13, 0, Math.PI, true); const g = new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); put(body, g, 0x8a1f38, [0, -.09, 1.07], { w: .014, shadow: false }); put(body, ball(.065), 0xff8096, [0, -.17, 1.1], { scale: [1, .62, .25], w: 0, shadow: false }); }
  /* 모자 */
  const hats = {}, hat = (id, name, f) => { const g = new T.Group(); g.position.set(0, .8, .3); g.rotation.x = .12; f(g); g.visible = false; body.add(g); hats[id] = [name, g]; }, cone = (r, h, n = 28) => new T.ConeGeometry(r, h, n);
  hat('berry', '딸기', g => { put(g, ball(.5, 32), 0xf0344f, [0, .13, 0], { scale: [1, .84, 1] }); for (let i = 0; i < 16; i++) { const a = i * 2.4, y = .1 + (i % 4) * .19, r = Math.sqrt(1 - y * y); put(g, ball(.03, 8), 0xffe08a, [Math.cos(a) * r * .505, .13 + y * .425, Math.sin(a) * r * .505], { w: 0, scale: [1, 1.4, 1], shadow: false }); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; put(g, ball(.17, 14), 0x58b368, [Math.cos(a) * .17, .55, Math.sin(a) * .17], { scale: [1, .28, .55], rot: [0, -a, -.28], w: .022 }); } put(g, new T.CylinderGeometry(.04, .055, .2, 12), 0x58b368, [0, .66, 0], { w: .022 }); });
  hat('crown', '왕관', g => { put(g, new T.CylinderGeometry(.42, .36, .24, 30), 0xffcf4a, [0, .23, 0]); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; put(g, cone(.17, .32, 14), 0xffcf4a, [Math.cos(a) * .34, .47, Math.sin(a) * .34], { w: .024 }); put(g, ball(.065, 12), 0xf0344f, [Math.cos(a) * .34, .66, Math.sin(a) * .34], { w: .02 }); } });
  hat('witch', '마법사', g => { put(g, new T.CylinderGeometry(.62, .66, .07, 36), 0x5d58c9, [0, .16, 0]); put(g, cone(.42, .95), 0x5d58c9, [0, .64, 0]); put(g, new T.CylinderGeometry(.385, .425, .12, 30), 0xffcf4a, [0, .26, 0], { w: 0 }); put(g, ball(.09), 0xffe58a, [0, 1.14, 0], { w: .022 }); });
  hat('santa', '산타', g => { put(g, cone(.43, .75), 0xf0344f, [.03, .52, 0], { rot: [0, 0, -.16] }); put(g, new T.TorusGeometry(.4, .12, 14, 34), 0xffffff, [0, .2, 0], { rot: [Math.PI / 2, 0, 0] }); put(g, ball(.15), 0xffffff, [.12, .94, 0]); });
  hat('beanie', '털비니', g => { put(g, new T.SphereGeometry(.46, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0x49b6e8, [0, .18, 0], { scale: [1, .95, 1] }); put(g, new T.TorusGeometry(.43, .1, 14, 34), 0xffe08a, [0, .2, 0], { rot: [Math.PI / 2, 0, 0] }); put(g, ball(.17), 0xffe08a, [0, .7, 0]); });
  hat('bow', '왕리본', g => { for (const s of [-1, 1]) put(g, ball(.27), 0xf0344f, [s * .3, .3, .12], { scale: [1, .8, .5], rot: [0, 0, s * .35] }); put(g, ball(.13), 0xff8096, [0, .28, .2]); });
  const picker = document.querySelector('.hats'), wear = id => { for (const k in hats) hats[k][1].visible = k === id; for (const b of picker.children) b.setAttribute('aria-pressed', b.dataset.id === id); hop(); };
  for (const id in hats) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.textContent = hats[id][0]; b.onclick = () => wear(id); picker.append(b); }
  /* 쓰다듬으면 폴짝, 털 뭉치가 날림 */
  let hopAt = -9, now = 0, dirty = true; const fluff = Array.from({ length: 14 }, () => { const m = put(scene, ball(.12, 12), PINK, [0, 0, 0], { w: .02, shadow: false }); m.visible = false; m.userData = { v: new T.Vector3() }; return m; });
  function hop(puff) { hopAt = now; dirty = true; if (puff && !calm.matches) for (const m of fluff) { const a = Math.random() * 6.28; m.position.copy(sheep.position); m.position.z += .6; m.visible = true; m.userData.v.set(Math.cos(a) * 2.2, 1.6 + Math.random() * 2.4, Math.sin(a) + .8); m.userData.s = sheep.scale.x; } }
  wear('berry'); hopAt = -9;

  /* 화면 크기에 따라 자리 잡기 */
  const sec = [...document.querySelectorAll('main .s')]; let mid = [], hh, hw, small, vh;
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; vh = innerHeight; small = innerWidth <= 860; gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2) * sharp); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); hh = 11 * Math.tan(Math.PI / 12); hw = hh * cam.aspect; sky.r.value = cam.aspect;
    mid = sec.map(n => { const b = n.getBoundingClientRect(), y = b.top + scrollY; return small ? y + b.height - vh / 2 : y + b.height / 2; }); dirty = true;
  }
  const where = () => { const y = scrollY + vh / 2; if (y <= mid[0]) return 0; for (let i = 1; i < mid.length; i++) if (y < mid[i]) return i - 1 + (y - mid[i - 1]) / (mid[i] - mid[i - 1]); return mid.length - 1; };
  const hold = p => { const i = Math.floor(p); return i + ease(clamp((p - i - .16) / .68)); };
  /* 장면마다: 책, 휴대폰, 복슬이 [x, y, 크기, 좌우, 위아래] (x와 y는 빈자리의 가운데에서) */
  const SIDE = [1, 1, -1, 1, -1, 1, -1, 1];
  const BOOK = [[-.5, .1, .98, -.42, -.1], [0, 0, 1, -.16, -.1], [0, 0, 1, .16, -.1], [0, 0, 1, -.16, -.1], [0, 0, 1, .16, -.1], [-1, 7, .7, -1, .3], [1, 7.5, .7, 1, 0], [-.35, -.25, .86, -.36, -.12]];
  const PHONE = [[0, -8, 1, 2, 0], [0, -8, 1, 2, 0], [0, -8, 1, 2, 0], [0, -8, 1, 2, 0], [.6, -8, 1, 2.4, 0], [-.35, .05, 1.05, -.34, -.06], [-2, 8, 1, -2.6, 0], [-2, 9, 1, -2.6, 0]];
  const SHEEP = [[1.0, -.78, .74, -.28, 0], [1.55, -1.42, .4, -.3, 0], [-1.55, -1.42, .4, .3, 0], [1.55, -1.42, .4, -.3, 0], [-1.55, -1.42, .4, .3, 0], [1.3, -1.1, .62, -.4, 0], [0, -.3, 1.14, .2, 0], [1.2, -1.02, .74, -.32, 0]];
  const at = (K, p, k) => { const i = Math.min(7, Math.floor(p)), j = Math.min(7, i + 1); return mix(K[i][k], K[j][k], p - i); };
  let px = 0, py = 0, mx = 0, my = 0, spin = 0, spinV = 0, drag = null, cur = null, sharp = 1, slow = 0, seen = 0;

  function frame(dt) {
    const aim = where(); cur = cur === null || calm.matches ? aim : mix(cur, aim, 1 - Math.exp(-dt * 7)); if (Math.abs(cur - aim) < .0004) cur = aim;
    const p = hold(cur), i = Math.min(7, Math.floor(p)), j = Math.min(7, i + 1), f = p - i, t = calm.matches ? 0 : now, wave = Math.sin(f * Math.PI);
    px = mix(px, mx, 1 - Math.exp(-dt * 4)); py = mix(py, my, 1 - Math.exp(-dt * 4));
    const s0 = small ? Math.min(hw * 2 / 4.7, hh * .92 / 3.7) : Math.min(hw * 1.12 / 4.5, hh * 1.62 / 3.6), cx = small ? 0 : mix(SIDE[i], SIDE[j], f) * hw * .4, cy = small ? hh * .4 : -.05;
    const place = (g, K, dy = 0) => { g.position.set(cx + at(K, p, 0) * s0, cy + (at(K, p, 1) + dy) * s0, 0); g.scale.setScalar(at(K, p, 2) * s0); g.rotation.y = at(K, p, 3); g.rotation.x = at(K, p, 4); };
    /* 하늘과 구름 */
    sky.a.value.lerpColors(mood[i][0], mood[j][0], f); sky.b.value.lerpColors(mood[i][1], mood[j][1], f); sky.a.value.lerp(blush, wave * .55); sky.b.value.lerp(blush, wave * .4); cloud.color.lerpColors(mood[i][2], mood[j][2], f); const night = clamp(p - 6); sky.ray.value = 1 - night; sky.t.value = t; sky.at.value.set(.5 + cx / hw / 2, .5 + cy / hh / 2);
    seas.forEach((m, k) => { m.position.x = Math.sin(t * .1 + k * 2) * .3 - px * (.1 + k * .14); m.position.y = Math.sin(t * .4 + k) * .06 + (small ? 0 : Math.sin(p * 1.4) * .15); });
    drift.forEach((m, k) => { m.position.x = m.userData.x + Math.sin(t * .13 + k * 1.7) * .7 - px * .2; m.position.y = m.userData.y + ((p * .8 + k * 1.3) % 2 - 1) * .35; });
    const arc = Math.max(1 - Math.abs(p) * 1.4, 1 - Math.abs(p - 2) * 1.3, 1 - Math.abs(p - 6) * 1.3); bow.position.set(cx * 1.9, mix(-13, small ? -1 : -3.4, ease(clamp(arc * 1.6))), -10); bow.scale.setScalar(small ? .62 : .85); bow.visible = arc > 0;
    moon.visible = stars.visible = night > 0; moon.position.set(cx + (small ? 1.2 : 3.4), mix(-8, small ? 5 : 3.1, ease(night)), -9); stars.material.opacity = night * (.75 + Math.sin(t * 2) * .2);
    /* 다이어리 */
    const closed = p > 5.5, open = closed ? 0 : clamp(p); place(book, BOOK, Math.sin(t * .9) * .045); const lean = book.scale.x; book.position.x -= Math.cos(book.rotation.y) * (1 - open) * W / 2 * lean; book.position.z = wave * .3; book.rotation.y += px * .1; book.rotation.x += py * .07 - wave * .05; lid.rotation.y = -Math.PI * open; leaves.forEach((g, k) => g(closed ? 0 : clamp(p - 1 - k))); book.visible = p < 4.98 || p > 6.02;
    place(phone, PHONE, Math.sin(t * .9 + 1) * .05); phone.rotation.y += px * .16; phone.rotation.x += py * .1; phone.rotation.z = -.05; phone.visible = p > 4 && p < 6; lock.rotation.y = Math.sin(t * 1.1) * .35;
    /* 복슬이 */
    const h = now - hopAt, up = h < .7 ? Math.sin(h / .7 * Math.PI) : 0; place(sheep, SHEEP); sheep.position.z = (1.15 + wave * 2) * s0; sheep.position.y += up * .5 * sheep.scale.x - wave * .15 * s0; if (!drag) { spinV *= Math.exp(-dt * 2.5); spin += spinV * dt; if (Math.abs(spinV) < .3) spin = mix(spin, Math.round(spin / 6.2832) * 6.2832, 1 - Math.exp(-dt * 2)); } sheep.rotation.y += spin + px * .28 + wave * SIDE[i] * .8; sheep.rotation.x = py * .12;
    const q = Math.sin(t * 2.1) * .013 - (h < .12 ? .12 : 0) + up * .05; body.scale.set(1 - q, 1 + q, 1 - q); body.rotation.z = Math.sin(t * 1.05) * .025; const blink = (t % 4.3) < .16 && t > 1 ? .35 : 1; for (const e of eyes) e.scale.y = blink;
    for (const m of fluff) if (m.visible) { const u = m.userData; u.v.y -= dt * 4.5; m.position.addScaledVector(u.v, dt * Math.max(.5, u.s)); u.s -= dt * .75; if (u.s <= .02) m.visible = false; else m.scale.setScalar(u.s); }
    /* 스티커 */
    flying.forEach((g, k) => { const u = g.userData, a = u.a + p * .7 + t * .03, wide = small ? .82 : 1.12; const ox = Math.cos(a) * u.r * wide * s0; g.position.set(cx + (small ? ox : clamp(ox, -hw * .56, hw * .56)), cy + Math.sin(a) * u.r * .8 * s0 + Math.sin(t * .8 + k) * .09, u.z - .5); g.rotation.set(Math.sin(t * .7 + k) * .25, Math.sin(t * .6 + k * 2) * .5 + px * .3, Math.sin(k * 5) * .3 + Math.sin(t * .5 + k) * .1); g.scale.setScalar(u.s * s0 * (small ? 1.1 : 1)); });
    fall.forEach(([x, y, z, a], k) => { dummy.position.set(x + Math.sin(t * .5 + a) * .5, 4 - ((y + t * .32 + p * .9) % 8), z); dummy.rotation.set(t * .8 + a, t * .6 + a, a); dummy.scale.set(1, 1.5, 1); dummy.updateMatrix(); petals.setMatrixAt(k, dummy.matrix); }); petals.instanceMatrix.needsUpdate = true;
    document.body.classList.toggle('night', p > 6.55); gl.render(scene, cam); return cur !== aim || h < .8;
  }

  /* 손과 마우스 */
  const ray = new T.Raycaster(), pt = new T.Vector2(), hit = e => { if (e.target.closest?.('a,button,.t,.more,header')) return false; pt.set(e.clientX / canvas.clientWidth * 2 - 1, 1 - e.clientY / canvas.clientHeight * 2); ray.setFromCamera(pt, cam); return ray.ray.distanceToPoint(sheep.position) < sheep.scale.x * 1.05; };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calm.matches) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } if (drag && e.pointerId === drag.id) { const d = (e.clientX - drag.x) * .011; drag.x = e.clientX; drag.far += Math.abs(d); spin += d; spinV = clamp(d * 45, -14, 14); dirty = true; } else if (e.pointerType === 'mouse') document.documentElement.style.cursor = hit(e) ? 'grab' : ''; }, { passive: true });
  addEventListener('pointerdown', e => { if (e.button === 0 && hit(e)) { drag = { id: e.pointerId, x: e.clientX, far: 0 }; if (e.pointerType === 'mouse') e.preventDefault(); } });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (e.type === 'pointerup' && drag.far < .12) hop(true); drag = null; dirty = true; }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  addEventListener('scroll', () => { dirty = true; }, { passive: true }); const watch = new ResizeObserver(size); watch.observe(document.querySelector('main')); addEventListener('resize', size); size();
  const more = document.querySelector('.more'); new IntersectionObserver(([e]) => document.body.classList.toggle('deep', e.isIntersecting), { rootMargin: '0px 0px -88% 0px' }).observe(more); let before = 0;
  gl.compile(scene, cam); frame(.016);
  gl.setAnimationLoop(ms => {
    const dt = Math.min(.05, (ms - before) / 1000 || .016), raw = ms - before; before = ms; now += dt; if (more.getBoundingClientRect().top < -140 || calm.matches && !dirty) return;
    dirty = frame(dt);
    /* 느린 기기에서는 선명도를 조금씩 낮춤 */
    if (++seen > 40 && sharp > .5) { slow = mix(slow, raw < 400 ? raw : 16, .06); if (slow > 30) { sharp = Math.max(.5, sharp * .8); slow = 16; seen = 0; size(); } }
  });
}
