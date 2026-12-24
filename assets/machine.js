import { spark } from "./spark.js";
import { sample } from "./geometry.js";
import * as T from "./vendor/three.js";
const tau = Math.PI * 2;
// A wraparound photographic studio with long diffusers and black reflection flags.
function studio(renderer) {
  const w = 512,
    h = 256,
    data = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h;
      let l = v > 0.5 ? 0.8 : 0.32;
      if (v > 0.7) l = 2;
      if (v > 0.47 && v < 0.66) l = 0.04;
      for (const [left, right, bottom, top, intensity] of [
        [0.03, 0.21, 0.52, 0.84, 5],
        [0.38, 0.41, 0.28, 0.84, 6],
        [0.53, 0.61, 0.38, 0.88, 0.01],
        [0.68, 0.89, 0.62, 0.86, 8],
        [0.94, 0.96, 0.32, 0.75, 3],
        [0.18, 0.36, 0.18, 0.4, 1.9],
      ]) {
        if (u > left && u < right && v > bottom && v < top) l = intensity;
      }
      data.set([l, l * 0.99, l * 0.96, 1], 4 * (y * w + x));
    }
  let env = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer),
    map = gen.fromEquirectangular(env).texture;
  env.dispose();
  gen.dispose();
  return map;
}
export async function start(canvas, getProgress, assetReady) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.1, 240);
  scene.environment = studio(renderer);
  const key = new T.DirectionalLight(0xfff7ed, 2.1);
  key.position.set(-4, 7, 3);
  scene.add(key);
  const group = (parent) => {
    const g = new T.Group();
    parent.add(g);
    return g;
  };
  const root = group(scene);
  const gallery = canvas.id === "model";
  if (gallery) {
    scene.environmentIntensity = 0.65;
    key.intensity = 1.55;
  }
  const mat = (color, metalness = 0.8, roughness = 0.28) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const dark = mat(0x27282a, 0.77, 0.31),
    rubber = mat(0x0d0d0f, 0.22, 0.65),
    alloy = mat(0xbabbb9, 0.95, 0.24),
    edge = mat(0xe4e4e2, 0.93, 0.16),
    white = mat(0xe3e1d9, 0.38, 0.32),
    orange = mat(0xff4903, 0.42, 0.26);
  const hot = new T.MeshBasicMaterial({ color: 0xff5207 });
  function mesh(g, geo, m, z = 0) {
    const a = new T.Mesh(geo, m);
    a.position.z = z;
    g.add(a);
    return a;
  }
  function ring(g, r, b, z, length, m, c = 0.012, start = 0, arc = tau) {
    c = Math.min(c, length * 0.45, (r - b) * 0.45);
    const d = length / 2;
    const points = [
      [b + c, -d],
      [b, -d + c],
      [b, d - c],
      [b + c, d],
      [r - c, d],
      [r, d - c],
      [r, -d + c],
      [r - c, -d],
      [b + c, -d],
    ].map(([x, y]) => new T.Vector2(x, y));
    const geo = new T.LatheGeometry(
      points,
      Math.ceil((160 * arc) / tau),
      start,
      arc,
    );
    geo.rotateX(Math.PI / 2);
    m.side = T.DoubleSide;
    return mesh(g, geo, m, z);
  }
  function repeat(g, n, r, z, geo, m, turn = 0, tilt = 0) {
    const inst = new T.InstancedMesh(geo, m, n),
      o = new T.Object3D();
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n + turn;
      o.position.set(r * Math.cos(a), r * Math.sin(a), z);
      o.rotation.set(0, tilt, a, "ZYX");
      o.updateMatrix();
      inst.setMatrixAt(i, o.matrix);
    }
    g.add(inst);
    return inst;
  }
  const bars = (g, n, r, z, w, h, d, m, t = 0, tilt = 0) =>
    repeat(g, n, r, z, new T.BoxGeometry(w, h, d), m, t, tilt);
  function bolts(g, n, r, z, s) {
    for (const [radius, h, offset, segments, m] of [
      [1.22, 0.28, 0, 32, rubber],
      [1, 0.48, 0.19, 24, alloy],
      [0.58, 0.05, 0.45, 6, rubber],
    ]) {
      const geo = new T.CylinderGeometry(
        s * radius,
        s * radius,
        s * h,
        segments,
      );
      geo.rotateX(Math.PI / 2);
      repeat(g, n, r, z + s * offset, geo, m);
    }
  }
  const { sin, cos, pow, sqrt } = Math;
  const vec = (...a) => new T.Vector3(...a);
  let seed = 1759;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const signed = () => rand() * 2 - 1;
  const smooth = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  const [obj, part, vane] = await Promise.all([
    fetch(new URL("./vendor/face.obj", import.meta.url))
      .then((r) => r.text())
      .then(assetReady),
    new T.GLTFLoader()
      .loadAsync(new URL("./ring.glb?v=2", import.meta.url).href)
      .then(assetReady),
    new T.GLTFLoader()
      .loadAsync(new URL("./vane.glb", import.meta.url).href)
      .then(assetReady),
  ]);
  // Break the canonical mesh into individual porcelain scales, with dark seams beneath.
  const vertices = [],
    tiles = [],
    normals = [],
    shades = [],
    offsets = [];
  const mask = group(root);
  const ivory = new T.Color(0xd9d7d0);
  for (const line of obj.split("\n")) {
    const [kind, ...fields] = line.trim().split(/\s+/);
    if (kind === "v") {
      const [x, y, z] = fields.map(Number);
      vertices.push(vec(x, y + 0.5, z - 2.5));
    }
    if (kind !== "f") continue;
    const points = fields.map((f) => vertices[parseInt(f) - 1]);
    const center = vec()
      .add(points[0])
      .add(points[1])
      .add(points[2])
      .multiplyScalar(1 / 3);
    const fracture = smooth((2.5 - center.z) / 6) * rand() ** 2;
    const color =
      rand() < fracture * 0.28
        ? new T.Color(0xff4b00)
        : ivory.clone().multiplyScalar(0.56 + rand() * 0.43);
    const normal = vec()
      .subVectors(points[1], points[0])
      .cross(vec().subVectors(points[2], points[0]))
      .normalize();
    const lift = normal.clone().multiplyScalar(fracture * 2.6);
    for (const point of points) {
      tiles.push(
        ...point
          .clone()
          .lerp(center, 0.025 + 0.21 * fracture)
          .add(lift)
          .toArray(),
      );
      normals.push(...normal.toArray());
      shades.push(...color.toArray());
      offsets.push(
        ...center
          .clone()
          .normalize()
          .multiplyScalar(2 + fracture * 9)
          .add(lift)
          .toArray(),
      );
    }
  }
  const geometry = new T.BufferGeometry();
  for (const [key, data] of Object.entries({
    position: tiles,
    normal: normals,
    color: shades,
  }))
    geometry.setAttribute(key, new T.Float32BufferAttribute(data, 3));
  const ceramic = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.45,
    metalness: 0.24,
    side: T.DoubleSide,
  });
  mesh(mask, geometry, ceramic);
  const under = mesh(mask, geometry, mat(0x272523, 0.3, 0.6));
  under.scale.setScalar(0.984);
  const eyes = [];
  for (const sign of [-1, 1]) {
    const eye = mesh(mask, new T.SphereGeometry(1.42, 24, 16), dark);
    eye.position.set(sign * 3.15, 3.13, -0.145);
    const iris = mesh(mask, new T.SphereGeometry(0.29, 16, 12), hot);
    iris.position.copy(eye.position);
    iris.position.z += 1.26;
    eyes.push({ iris, eye });
  }
  const armature = group(root);
  const mounts = Array.from({ length: 3 }, (_, i) => {
    const g = group(armature);
    ring(g, 1.53, 1.42, 0, 0.085, dark);
    ring(g, 1.55, 1.53, 0, 0.058, edge);
    ring(g, 1.425, 1.397, 0, 0.07, orange);
    bars(g, 120, 1.48, 0.045, 0.048, 0.009, 0.008, alloy);
    if (gallery && i > 0) {
      ring(g, 1.47, 1.34, -0.035, 0.115, dark);
      ring(g, 1.375, 1.345, 0.025, 0.04, edge);
      bars(g, 72, 1.41, 0.03, 0.055, 0.035, 0.049, alloy);
      bars(g, 24, 1.41, 0.055, 0.049, 0.023, 0.017, hot);
    }
    if (i === 0) {
      const flange = part.scene.children[0];
      flange.rotation.x = Math.PI / 2;
      flange.material = alloy;
      g.add(flange);
      bolts(g, 12, 1.335, 0.066, 0.053);
    } else {
      for (let j = 0; j < 6; j++)
        ring(
          g,
          1.59,
          1.47,
          0.03,
          0.14,
          j === 0 || (gallery && j === 3) ? orange : white,
          0.018,
          (j * tau) / 6,
          0.82,
        );
      bolts(g, 6, 1.51, 0.104, 0.03);
    }
    g.scale.setScalar(5.35 + i * 0.79);
    return g;
  });
  // The Sculta leaf is authored around the optical axis. Move its origin to
  // the drilled pivot before copying it around the independently driven iris.
  const rotor = group(armature);
  const leaf = vane.scene.children[0].geometry;
  leaf.rotateX(Math.PI / 2);
  leaf.translate(-5.41, 0, 0);
  const iris = group(rotor);
  const leaves = Array.from({ length: 12 }, (_, j) => {
    const pivot = group(iris);
    pivot.rotation.z = (j * tau) / 12;
    const blade = mesh(pivot, leaf, j % 4 === 0 ? orange : white);
    blade.position.x = 5.41;
    return blade;
  });
  bolts(iris, 12, 5.41, 0.27, 0.21);
  ring(iris, 5.95, 5.1, -0.38, 0.24, dark);
  ring(iris, 5.91, 5.84, -0.21, 0.09, hot);
  const housing = group(rotor);
  ring(housing, 5.7, 2.15, -0.9, 0.72, rubber, 0.16);
  ring(housing, 5.85, 5.55, -1.34, 0.25, alloy);
  ring(housing, 3.18, 2.25, -0.51, 0.35, edge);
  ring(housing, 2.46, 2.22, -0.21, 0.38, hot);
  bars(housing, 144, 4.22, -0.47, 2, 0.056, 0.12, alloy);
  bars(housing, 48, 5.69, -0.98, 0.47, 0.15, 0.82, orange);
  if (gallery) {
    const rimLight = new T.DirectionalLight(0xff9f45, 2.6);
    rimLight.position.set(5, -2, -3);
    scene.add(rimLight);
    const copper = mat(0xb75d2f, 0.87, 0.19);
    const graphite = mat(0x39332d, 0.7, 0.43);
    // Stepped recesses between the leaf pivots and the outer bearing.
    ring(housing, 8.85, 5.2, -1.76, 0.82, rubber, 0.22);
    ring(housing, 8.82, 8.36, -1.33, 0.3, graphite);
    ring(housing, 8.49, 8.38, -1.15, 0.16, edge);
    ring(housing, 7.95, 7.76, -1.22, 0.29, copper);
    ring(housing, 7.14, 6.86, -1.08, 0.28, edge);
    ring(housing, 6.77, 5.76, -0.91, 0.56, graphite);
    ring(housing, 6.14, 6.05, -0.59, 0.15, hot);
    bars(housing, 84, 7.46, -1.1, 0.53, 0.21, 0.27, copper);
    bars(housing, 36, 8.14, -1.05, 0.33, 0.13, 0.33, orange);
    bolts(housing, 24, 6.46, -0.56, 0.15);
    ring(iris, 5.68, 5.29, -0.08, 0.34, rubber);
    bars(iris, 72, 5.11, -0.08, 0.36, 0.06, 0.31, copper);
  }
  const lens = group(rotor);
  mesh(lens, new T.SphereGeometry(2.18, 64, 32), mat(0x190e0a, 0.72, 0.16));
  ring(lens, 2.16, 2.05, 0.79, 0.16, orange);
  ring(lens, 1.83, 1.74, 1.34, 0.07, hot);
  bars(lens, 72, 1.53, 1.69, 0.25, 0.035, 0.04, hot);
  ring(lens, 1.32, 1.25, 1.81, 0.09, edge);
  const pupil = mesh(lens, new T.SphereGeometry(0.88, 32, 20), hot, 2.07);
  mesh(
    lens,
    new T.SphereGeometry(0.49, 32, 20),
    new T.MeshBasicMaterial({ color: 0xfff9da }),
    2.57,
  );
  const halo = document.createElement("canvas");
  halo.width = halo.height = 128;
  const ctx = halo.getContext("2d");
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#ffedba");
  glow.addColorStop(0.28, "#ff5600ad");
  glow.addColorStop(1, "#ff420000");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const flare = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(halo),
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  flare.position.z = 3.1;
  lens.add(flare);
  const ripple = mesh(
    rotor,
    new T.TorusGeometry(1, 0.006, 6, 128),
    new T.MeshBasicMaterial({
      color: 0xff6010,
      transparent: true,
      depthWrite: false,
    }),
    3.25,
  );
  const control = document.querySelector("#disassemble");
  let opened = false,
    split = 0;
  control.hidden = false;
  control.onclick = () => {
    opened = !opened;
    burst = performance.now() / 1000;
    control.textContent = opened ? "Assemble core" : "Explode core";
    dirty = true;
  };
  const N = 3400,
    count = 330;
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    mat(0xffffff, 0.56, 0.34),
    N,
  );
  const nodes = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 7),
    orange,
    count,
  );
  const sparks = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), hot, 90);
  for (const m of [dust, nodes, sparks]) {
    m.frustumCulled = false;
    root.add(m);
  }
  const links = [],
    cloud = [],
    current = [],
    words = [],
    sizes = [],
    dna = [],
    streams = [],
    network = [],
    logo = [],
    swirl = [];
  for (let j = 0; j < N; j++) {
    const a = rand() * tau,
      b = signed(),
      r = sqrt(1 - b * b),
      k = rand() ** 0.34;
    const d = vec(r * cos(a), b, r * sin(a));
    const noise = rand() ** 6;
    const q = d.clone().multiplyScalar(k * (7.1 + noise * 4.7));
    q.y = q.y * 0.97 + 3.1;
    q.z = q.z * 1.23 - 6.45 - noise * 2;
    if (q.z > -0.9) q.z = -0.9;
    cloud.push(q);
    current.push(vec());
    words.push(vec());
    sizes.push(0.045 + rand() ** 4 * 0.26);
    const t = ((j * 131) % N) / N,
      h = t * 19.2,
      side = j % 2 ? 1 : -1;
    const helix = j % 5 === 0 ? signed() : side;
    dna.push(
      vec(
        4 * cos(h) * helix + signed() * 0.38,
        18 * t - 9,
        4 * sin(h) * helix + signed() * 0.38,
      ),
    );
    // Five staggered planes funnel many inputs down to one output.
    const layer = j % 5,
      width = [9, 7, 5, 3, 1][layer],
      cell = Math.floor(j / 5) % (width * width);
    const spread = layer === 4 ? 0.66 : 0.23;
    network.push(
      vec(
        (layer - 2) * 4.4 + signed() * spread,
        ((cell % width) - (width - 1) / 2) * 1.79 + signed() * spread,
        (Math.floor(cell / width) - (width - 1) / 2) * 1.79 + signed() * spread,
      ),
    );
    // Six winding streams carry network signals into the optical core.
    const radius = 2.3 + 5.2 * rand();
    const angle = (j * tau) / 6 + radius * 0.86 + d.x * 0.075;
    streams.push(vec(radius * cos(angle), radius * sin(angle), d.z * 0.28));
    const y = signed() * 6.7;
    logo.push(
      vec(((j % 3) - 1) * 6 + signed() * 2.08 + y * 0.39, y, signed() * 1.55),
    );
    swirl.push(vec(signed() * 10, signed() * 10, signed() * 10));
    dust.setColorAt(
      j,
      new T.Color(
        rand() < 0.24 ? 0xff5000 : rand() < 0.55 ? 0x242526 : 0x92928c,
      ),
    );
    if (j < count)
      nodes.setColorAt(j, new T.Color(rand() < 0.62 ? 0xff902c : 0xff4200));
  }
  const originalColors = dust.instanceColor.array.slice();
  const generatedColors = originalColors.slice();
  const palette = [0x484849, 0xff5413, 0x91918b, 0x27272b].map(
    (c) => new T.Color(c),
  );
  let tint = 0;
  // The graph shares its moving vertices with the metal fragments.
  for (let j = 0; j < count; j++) {
    const nearest = [];
    for (let k = 0; k < count; k++)
      if (j !== k) nearest.push([cloud[j].distanceToSquared(cloud[k]), k]);
    nearest.sort((a, b) => a[0] - b[0]);
    for (const [, k] of nearest.slice(0, 5)) if (k > j) links.push([j, k]);
  }
  const paths = links.map((_, j) => {
    const layer = j % 4;
    return [
      layer + 5 * ((j * 13) % 66),
      layer + 1 + 5 * ((j * 23 + Math.floor(j / 4)) % 66),
    ];
  });
  const wire = new T.BufferGeometry();
  const lines = new T.Float32BufferAttribute(
    new Float32Array(links.length * 6),
    3,
  );
  wire.setAttribute("position", lines);
  const synapses = new T.LineSegments(
    wire,
    new T.LineBasicMaterial({
      color: 0xe9520a,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  synapses.frustumCulled = false;
  root.add(synapses);
  const o = new T.Object3D(),
    v = vec();
  function put(inst, j, pos, size) {
    o.position.copy(pos);
    o.scale.setScalar(size);
    o.updateMatrix();
    inst.setMatrixAt(j, o.matrix);
  }
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let px = 0,
    py = 0,
    x = 0,
    y = 0,
    turn = 0,
    drag = null,
    burst = -10;
  canvas.onpointerdown = (e) => {
    drag = { x: e.clientX, start: turn };
    canvas.setPointerCapture(e.pointerId);
    burst = performance.now() / 1000;
  };
  canvas.onpointermove = (e) => {
    const box = canvas.getBoundingClientRect();
    x = (e.clientX - box.left) / box.width - 0.5;
    y = (e.clientY - box.top) / box.height - 0.5;
    if (drag) turn = drag.start + (e.clientX - drag.x) * 0.009;
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointerleave = () => {
    x = y = 0;
  };
  let lastTime = 0;
  let dirty = true,
    previous = -1,
    form = "",
    mix = 0,
    transition = 1;
  const from = words.map((q) => q.clone());
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  const faceAngle = -1.02;
  for (const q of cloud)
    q.applyAxisAngle(vec(0, 1, 0), faceAngle).add(vec(-3.3, -0.55, 0));
  mask.position.set(-3.3, -0.55, 0);
  mask.rotation.y = faceAngle;
  const exhibits = group(root);
  const city = group(exhibits),
    reports = group(exhibits),
    book = group(exhibits);
  const cube = new T.BoxGeometry(1, 1, 1);
  // Shared chamfered silhouette for machined blocks, report plates and covers.
  const rounded = new T.BoxGeometry(1, 1, 1, 6, 6, 6);
  const corners = rounded.attributes.position;
  for (let i = 0; i < corners.count; i++) {
    const point = vec().fromBufferAttribute(corners, i);
    const inner = point.clone().clampScalar(-0.45, 0.45);
    point.sub(inner).normalize().multiplyScalar(0.05).add(inner);
    corners.setXYZ(i, point.x, point.y, point.z);
  }
  rounded.computeVertexNormals();
  function block(parent, m, x, y, z, w, h, d) {
    const b = mesh(parent, gallery && w > 1 && h > 1 ? rounded : cube, m);
    b.position.set(x, y, z);
    b.scale.set(w, h, d);
    return b;
  }
  block(city, dark, 0, -4.4, 0, 13, 0.55, 13);
  const towers = [];
  const floors = new T.InstancedMesh(cube, dark, 36 * 8);
  const band = new T.Object3D();
  city.add(floors);
  floors.frustumCulled = false;
  for (let i = 0; i < 36; i++) {
    const a = (i % 6) - 2.5,
      b = Math.floor(i / 6) - 2.5,
      h =
        2 +
        11 * Math.exp(-0.29 * (a * a + b * b)) * (0.6 + 0.4 * Math.cos(i * 18));
    const tower = group(city);
    tower.position.set(a * 2, -4, b * 2);
    block(tower, i % 4 ? alloy : orange, 0, h / 2, 0, 1.55, h, 1.55);
    block(tower, hot, 0, h + 0.09, 0, 1.59, 0.12, 1.59);
    if (gallery) block(tower, dark, 0, h + 0.21, 0, 1.22, 0.14, 1.22);
    tower.userData.height = h;
    towers.push(tower);
  }
  const sheets = Array.from({ length: 6 }, (_, j) => {
    const page = group(reports);
    block(page, j === 5 ? white : dark, 0, 0, 0, 9, 12, 0.13);
    block(page, orange, -2, 4, 0.1, 3, 0.5, 0.1);
    for (let k = 0; k < 9; k++)
      block(
        page,
        k % 3 ? alloy : orange,
        0,
        2.8 - k * 0.85,
        0.1,
        7 - (k % 3),
        0.21,
        0.08,
      );
    if (gallery) {
      block(page, edge, 0, 5.2, 0.14, 6.8, 0.15, 0.14);
      block(page, hot, 2.7, 4, 0.14, 1.2, 0.48, 0.15);
    }
    return page;
  });
  for (const sign of [-1, 1]) {
    block(book, orange, sign * 4, 0, -0.36, 8, 11, 0.4);
    block(book, white, sign * 4, 0, 0, 7.6, 10.6, 0.5);
    for (let j = 0; j < 12; j++)
      block(
        book,
        j % 5 ? dark : orange,
        sign * 4,
        4 - j * 0.7,
        0.3,
        5.3 + cos(j * 12),
        0.15,
        0.05,
      );
  }
  if (gallery) {
    block(book, dark, 0, 0, 0.32, 0.32, 11, 0.32);
    block(book, orange, 1.42, -3.8, 0.43, 0.62, 4.7, 0.1);
  }
  const pages = Array.from({ length: 5 }, () => {
    const page = group(book);
    block(page, white, 3.8, 0, 0, 7.6, 10.5, 0.055);
    return page;
  });
  const tools = group(root);
  const arms = Array.from({ length: 3 }, (_, j) => {
    const joint = group(tools);
    joint.rotation.z = (tau * j) / 3;
    const elbow = group(joint);
    elbow.position.x = 10;
    block(elbow, alloy, -2, 0, 0, 4, 0.6, 0.65);
    mesh(elbow, new T.SphereGeometry(0.75, 16, 12), orange);
    block(elbow, hot, -4, 0, 0, 0.4, 0.8, 0.88);
    return elbow;
  });

  const ignite = gallery
    ? () => {}
    : spark(root, flare.material.map, logo, () => (dirty = true));
  // Use the same meshes, lighting and camera to make the three exhibit buttons.
  if (gallery) {
    const objects = [city, reports, book];
    const visible = root.children.filter(
      (node) => node.visible && node !== exhibits,
    );
    visible.forEach((node) => (node.visible = false));
    camera.position.z = 31;
    camera.aspect = 1.5;
    camera.updateProjectionMatrix();
    renderer.setSize(360, 240, false);
    exhibits.rotation.set(0.39, -0.49, 0.04);
    document.querySelectorAll("#projects canvas").forEach((thumbnail, i) => {
      objects.forEach((node, j) => (node.visible = i === j));
      sheets.forEach((page, k) =>
        page.position.set((k - 2.5) * 1.1, 0, k - 2.5),
      );
      sheets.forEach((page, k) => (page.rotation.z = (2.5 - k) * 0.15));
      renderer.render(scene, camera);
      thumbnail.width = 360;
      thumbnail.height = 240;
      thumbnail.getContext("2d").drawImage(canvas, 0, 0, 360, 240);
    });
    visible.forEach((node) => (node.visible = true));
    resize();
    document
      .querySelector("#restore")
      .addEventListener("click", () => (dirty = true));
  }
  let selection = 0,
    zoom = 1;
  document
    .querySelector("#projects")
    .addEventListener("click", () => (dirty = true));
  reduced.onchange = () => (dirty = true);
  const shapes = [cloud, network, streams, dna, logo];
  function frame(ms) {
    requestAnimationFrame(frame);
    const step = Math.min(4, (ms - lastTime) * 0.06);
    lastTime = ms;
    const stop = reduced.matches;
    const target = getProgress();
    const chapter = stop
      ? Math.round(target)
      : previous < 0 || Math.abs(previous - target) < 0.0001
        ? target
        : previous + (target - previous) * (1 - 0.84 ** step);
    const p = Math.max(0, chapter - 1);
    const awake = smooth(chapter);
    if (stop && !dirty && previous === chapter && !drag && !turn) return;
    if (chapter === 0 && previous === 0 && !dirty && !drag && !turn) {
      ignite(
        stop ? 0 : ms / 1000,
        0,
        stop ? 0 : Math.max(0, 1 - (ms / 1000 - burst)),
      );
      root.rotation.y = 0.25 * x;
      root.rotation.x = 0.2 * y;
      renderer.render(scene, camera);
      return;
    }
    previous = chapter;
    dirty = false;
    const time = stop ? 0 : ms / 1000;
    const i = Math.min(3, Math.floor(p)),
      t = smooth(p - i);
    const aim = form ? 1 : 0;
    mix = stop ? aim : mix + (aim - mix) * (1 - 0.926 ** step);
    if (Math.abs(mix - aim) < 0.001) mix = aim;
    transition = stop ? 1 : Math.min(1, transition + 0.014 * step);
    const word = mix * smooth(1 - Math.abs(p - 3));
    const generated = form === "AI" ? word : 0;
    const explode = Math.max(smooth(p), word);
    if (tint !== generated) {
      tint = generated;
      const rgb = dust.instanceColor.array;
      for (let j = 0; j < rgb.length; j++)
        rgb[j] =
          originalColors[j] + (generatedColors[j] - originalColors[j]) * tint;
      dust.instanceColor.needsUpdate = true;
    }
    const inference = smooth(1 - Math.abs(p - 0.5) * 2);
    const kick = stop
      ? 0
      : Math.sin(Math.PI * Math.min(1, Math.max(0, time - burst) / 1.15)) ** 2;
    px += (x - px) * 0.06;
    py += (y - py) * 0.06;
    if (!drag) turn = stop || Math.abs(turn) < 0.0001 ? 0 : turn * 0.94 ** step;

    root.rotation.set(
      (stop ? 0 : py * 0.25) + 0.23 * sin(p * 2.2),
      -0.53 * inference +
        turn +
        generated * (0.22 + 0.21 * sin(time * 0.83)) +
        (stop ? 0 : px * 0.35) +
        0.064 * sin(time * 0.4) +
        sin(p * Math.PI) * 0.92,
      -0.09 * (1 - explode) +
        (0.41 - 0.22 * inference) *
          sin(p * 1.5) *
          smooth(p) *
          (1 - smooth(p - 3)),
      "YXZ",
    );
    root.position.y = 0.17 * sin(time * 1.2);
    ignite(time, awake, kick);
    for (const { eye, iris } of eyes) {
      iris.position.x = eye.position.x + px * 0.62;
      iris.position.y = eye.position.y - py * 0.55;
      iris.scale.y = 0.84 * smooth((awake - 0.6) * 2.5);
    }
    mask.visible = awake > 0.001 && explode < 0.999;
    if (mask.visible) {
      mask.scale.setScalar(awake * (1 - explode));
      const attr = geometry.attributes.position;
      for (let j = 0; j < tiles.length; j++)
        attr.array[j] = tiles[j] + offsets[j] * (explode * 2 + kick * 0.23);
      attr.needsUpdate = true;
    }
    const system = smooth(1 - Math.abs(p - 1));
    const factory = smooth(1 - Math.abs(p - 2));
    const creating = smooth(1 - Math.abs(p - 3));
    const selected = Number(document.body.dataset.project);
    if (selected !== selection) {
      selection = selected;
      zoom = 0;
    }
    zoom = stop ? 1 : Math.min(1, zoom + 0.025 * step);
    exhibits.visible = factory > 0.001;
    if (exhibits.visible) {
      exhibits.scale.setScalar(factory * (0.6 + 0.4 * smooth(zoom)));
      exhibits.rotation.set(
        0.31 + 0.1 * sin(time),
        -0.5 + 0.28 * sin(time * 0.53) + 1.4 * (1 - smooth(zoom)),
        0.06,
      );
      city.visible = selection === 0;
      reports.visible = selection === 1;
      book.visible = selection === 2;
      if (city.visible) {
        towers.forEach((a, j) => {
          a.scale.y = 0.91 + 0.09 * sin(time * 2 + j);
          const height = a.userData.height * a.scale.y;
          band.scale.set(1.57, 0.065, 1.57);
          for (let k = 0; k < 8; k++) {
            band.position.copy(a.position);
            band.position.y += (height * (k + 1)) / 9;
            band.updateMatrix();
            floors.setMatrixAt(j * 8 + k, band.matrix);
          }
        });
        floors.instanceMatrix.needsUpdate = true;
      }
      sheets.forEach((a, j) => {
        a.position.set((j - 2.5) * 1.1, 0.6 * sin(time + j), j - 2.5);
        a.rotation.z = (2.5 - j) * 0.09;
      });
      pages.forEach(
        (a, j) =>
          (a.rotation.y = -Math.PI * smooth((time * 0.25 + j * 0.08) % 1)),
      );
    }
    tools.visible = creating > 0.01 && word > 0.001 && transition < 1;
    tools.scale.setScalar(
      creating * smooth(transition * 5) * smooth((1 - transition) * 5),
    );
    tools.rotation.z = time;
    arms.forEach((arm, j) => (arm.rotation.z = sin(time * 5 + j) * 0.8));
    // A reversible timeline keeps every part in place on rapid clicks.
    split = stop
      ? Number(opened)
      : Math.max(0, Math.min(1, split + ((opened ? 1 : -1) * step) / 84));
    const spread = smooth(split);
    armature.visible = system > 0.001;
    armature.scale.setScalar(system);
    if (armature.visible) {
      // A travelling opening pulse, with a longer axial separation on demand.
      const phase = time * 1.18;
      const pulse = (0.5 + 0.5 * sin(phase)) ** 5;
      const shock = Math.max(kick, pulse);
      const release = (1 - system) * 8 + kick * 1.2;
      const travel = spread * 5.6 + release;
      const front = stop ? 1 : Math.min(1, Math.max(0, time - burst) / 1.15);
      ripple.visible = front < 1;
      ripple.scale.setScalar(1 + 10 * (1 - (1 - front) ** 2));
      ripple.material.opacity = (1 - front) ** 2;
      armature.rotation.y =
        0.28 + 0.19 * sin(time * 0.47) * (1 - spread) + spread * 0.92;
      armature.rotation.z = -0.15 - spread * 0.32 + (1 - system) * tau;
      rotor.rotation.z = 0.18 * time;
      iris.position.z = 0.3 + travel * 0.74;
      housing.position.z = -travel * 0.62;
      housing.rotation.z = -time * 0.52;
      lens.rotation.z = -time * 0.94;
      pupil.scale.setScalar(1 + shock * 0.14);
      flare.scale.setScalar(5 + shock * 3);
      leaves.forEach((blade, j) => {
        const wave = (0.5 + 0.5 * sin(phase - (j * tau) / 12)) ** 6;
        blade.rotation.z = -0.07 - 0.68 * shock - spread * 0.56 - wave * 0.17;
        blade.rotation.x = 0.12 + wave * 0.28 + spread * 0.38;
      });
      mounts.forEach((m, j) => {
        const direction = j % 2 ? -1 : 1;
        const tilt = gallery
          ? [0.06, 0.42, -0.5][j] + 0.24 * sin(time * 0.62 + j)
          : [0.06, 0.87, -0.68][j] + 0.32 * sin(time * 0.62 + j);
        m.position.z =
          (release + 5.6 * smooth((split - j * 0.14) / 0.72)) *
          [1.38, -1.36, -0.24][j];
        m.rotation.set(
          tilt * (1 - spread),
          (0.12 + j * 0.22) * cos(time * 0.49 + j) * (1 - spread),
          direction * (time * (0.22 + j * 0.12) + travel * 0.42 + shock * 0.32),
        );
      });
    }
    dust.visible = !gallery && awake > 0;
    const wave = sin(Math.PI * t) ** 2;
    const spin = time * 0.42;
    const cs = cos(spin),
      sn = sin(spin);
    for (let j = 0; j < N; j++) {
      const q = current[j];
      let signal = 0;
      if (system) {
        // Rotate the core endpoint only, so chapter transitions remain
        // continuous even after the page has been open for a long time.
        const point = streams[j];
        const r = point.length();
        signal = (0.5 + 0.5 * cos(1.2 * r + time * 4 + (j % 6))) ** 14;
        q.set(
          cs * point.x - sn * point.y,
          sn * point.x + cs * point.y,
          point.z + 3.5 + 0.5 * sin(time * 3 + r) + spread * (r - 4),
        ).lerp(p < 1 ? cloud[j] : streams[j], 1 - system);
        if (inference) q.lerp(network[j], inference);
      } else q.copy(shapes[i][j]).lerp(shapes[i + 1][j], t);
      const drift = (1 - explode) * (0.095 + smooth((q.x - 2) / 7) * 0.58);
      q.x += drift * sin(j + time * 0.6);
      q.y += drift * cos(j * 4 + time * 0.74);
      if (word) {
        v.copy(words[j]);
        if (form === "ocean")
          v.y +=
            1.7 * sin(v.x * 0.48 + time + v.z * 0.43) +
            0.94 * cos(v.z * 0.83 + time);
        if (form === "gravity")
          v.applyAxisAngle(
            axis,
            time * (0.22 + 6 / (v.length() + 2)),
          ).applyAxisAngle(horizontal, 0.57);
        if (form === "life") v.multiplyScalar(1 + 0.07 * sin(2 * time + v.y));
        v.lerp(from[j], 1 - smooth(transition));
        q.lerp(v, word);
      }
      q.addScaledVector(
        swirl[j],
        wave * 0.32 + kick * 0.18 + word * (1 - word) * 1.3,
      );
      const size =
        (1 - (0.81 - signal * 0.51) * system) *
        sizes[j] *
        (1 + kick * 0.6) *
        (1 - 0.44 * inference);
      o.rotation.set(j, time * 0.12 + j * 2, j * 0.14);
      put(
        dust,
        j,
        q,
        awake *
          ((1 - 0.87 * factory) * size * (1 - word) +
            word * (0.112 + generated * 0.068)),
      );
      if (j < count)
        put(
          nodes,
          j,
          q,
          (0.113 + 0.076 * sin(time * 2 + j) ** 4) *
            (1 - word) *
            (1 - smooth(p - 2)),
        );
    }

    const edges = inference > 0.5 ? paths : links;
    const strength = awake * Math.max(inference, 1 - smooth(p * 2));
    synapses.visible = sparks.visible = nodes.visible = strength > 0.003;
    if (synapses.visible) {
      synapses.material.opacity =
        strength * (0.63 - 0.5 * smooth(p) + kick * 0.3);
      edges.forEach(([a, b], j) => {
        current[a].toArray(lines.array, j * 6);
        current[b].toArray(lines.array, j * 6 + 3);
      });
      lines.needsUpdate = true;
      for (let j = 0; j < sparks.count; j++) {
        const [a, b] = edges[(j * 17) % edges.length];
        put(
          sparks,
          j,
          v.copy(current[a]).lerp(current[b], (time * 0.68 + j * 0.133) % 1),
          strength * (0.084 + kick * 0.09 + 0.084 * inference),
        );
      }
    }
    for (const m of [dust, nodes, sparks]) m.instanceMatrix.needsUpdate = true;
    camera.position.z =
      ((gallery ? 43 : 51) +
        inference * 6 +
        system * ((gallery ? 0 : 3) + 12 * spread) +
        wave * 4 +
        4 * (1 - awake) -
        10 * sin(Math.PI * awake) ** 2 -
        6 * (1 - smooth(zoom)) * factory +
        word * 1.6) /
      Math.min(1, camera.aspect);
    renderer.render(scene, camera);
  }
  const axis = vec(0, 1, 0),
    horizontal = vec(1, 0, 0);
  frame(0);
  const generate = (text, parts) => {
    transition = text ? 0 : 1;
    if (!transition) from.forEach((q, j) => q.copy(current[j]));
    form = parts ? "AI" : text.toLowerCase();
    dirty = true;
    if (parts)
      sample(parts, words, rand, (j, index) => {
        palette[index % palette.length].toArray(generatedColors, j * 3);
        tint = -1;
      });
    else if (form) sculpt(form, words, rand);
  };
  generate.capture = (callback) => {
    renderer.render(scene, camera);
    const photo = document.createElement("canvas");
    photo.width = canvas.width;
    photo.height = canvas.height;
    const ctx = photo.getContext("2d");
    ctx.fillStyle = "#110c09";
    ctx.fillRect(0, 0, photo.width, photo.height);
    ctx.drawImage(canvas, 0, 0);
    photo.toBlob(callback);
  };
  return generate;
}
// Sample parametric scenes or the filled pixels of a typeset word.
function sculpt(text, points, random) {
  const { sin, cos } = Math;
  const range = () => random() * 2 - 1;
  const horizontal = new T.Vector3(1, 0, 0),
    letters = [];
  if (!["ocean", "gravity", "life", "toronto"].includes(text)) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 200;
    const ctx = c.getContext("2d");
    ctx.font = "800 154px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text.toUpperCase(), 512, 100, 990);
    const pixels = ctx.getImageData(0, 0, c.width, c.height).data;
    let radius = 110;
    for (let y = 0; y < c.height; y += 2)
      for (let x = 0; x < c.width; x += 2) {
        if (pixels[(y * c.width + x) * 4 + 3] > 100) {
          letters.push([x - 512, 100 - y]);
          radius = Math.max(radius, Math.abs(x - 512));
        }
      }
    for (const l of letters) {
      l[0] *= 10.8 / radius;
      l[1] *= 10.8 / radius;
    }
  }
  points.forEach((v, j) => {
    const a = random() * tau,
      r = random(),
      s = range();
    switch (text) {
      case "ocean":
        v.set(range() * 10, s * 0.24, range() * 8).applyAxisAngle(
          horizontal,
          0.48,
        );
        break;
      case "gravity": {
        const radius = 4.3 + r ** 1.75 * 6.2;
        v.set(radius * cos(a), s * 0.18, radius * sin(a));
        break;
      }
      case "life": {
        const angle = j * 2.39996,
          rad = 8.7 * Math.sqrt(j / points.length);
        v.set(
          cos(angle) * rad,
          sin(angle) * rad,
          2.6 * sin(rad * 0.95 + cos(angle * 6)) + s * 0.26,
        );
        break;
      }
      case "toronto": {
        const building = j % 35,
          x = building * 0.6 - 10;
        const height =
          2 + (1 - Math.abs(x) / 12) * (4 + sin(building * 72) * 3);
        if (j % 5 === 0) {
          const y = 17 * r - 7,
            width = y > 6 ? 0.07 : y > 4 ? 1.05 : 0.24 + 0.04 * (4 - y);
          v.set(-2.5 + width * cos(a), y, width * sin(a) + 2);
        } else
          v.set(
            x + s * 0.29,
            -7 + r * height,
            sin(building * 23) * 2 + range() * 0.37,
          );
        break;
      }
      default: {
        const [x, y] = letters[Math.floor(r * letters.length)] || [
          cos(a) * 6,
          sin(a) * 6,
        ];
        v.set(x, y, s * 0.54);
      }
    }
  });
}
