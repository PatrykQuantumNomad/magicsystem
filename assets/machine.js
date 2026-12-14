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
    camera = new T.PerspectiveCamera(31, 1, 0.1, 60);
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
  const [obj, part] = await Promise.all([
    fetch(new URL("./vendor/face.obj", import.meta.url))
      .then((r) => r.text())
      .then(assetReady),
    new T.GLTFLoader()
      .loadAsync(new URL("./ring.glb", import.meta.url).href)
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
  for (const sign of [-1, 1]) {
    const eye = mesh(mask, new T.SphereGeometry(1.42, 24, 16), dark);
    eye.position.set(sign * 3.15, 3.13, -0.145);
    const iris = mesh(mask, new T.SphereGeometry(0.29, 16, 12), hot);
    iris.position.copy(eye.position);
    iris.position.z += 1.26;
    iris.scale.y = 0.72;
  }
  const armature = group(root);
  const mounts = Array.from({ length: 3 }, (_, i) => {
    const g = group(armature);
    ring(g, 1.53, 1.42, 0, 0.085, dark);
    ring(g, 1.55, 1.53, 0, 0.058, edge);
    ring(g, 1.425, 1.397, 0, 0.07, orange);
    bars(g, 120, 1.48, 0.045, 0.048, 0.009, 0.008, alloy);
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
          j === 0 ? orange : white,
          0.018,
          (j * tau) / 6,
          0.82,
        );
      bolts(g, 6, 1.51, 0.104, 0.03);
    }
    g.scale.setScalar(5.35 + i * 0.79);
    return g;
  });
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
    globe = [],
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
    globe.push(d.clone().multiplyScalar(6.6 * (0.76 + 0.24 * rand())));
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
  const shapes = [cloud, network, globe, dna, logo];
  function frame(ms) {
    requestAnimationFrame(frame);
    const step = Math.min(4, (ms - lastTime) * 0.06);
    lastTime = ms;
    const stop = reduced.matches;
    const target = document.body.classList.contains("loading-model")
      ? 1
      : getProgress();
    const p = stop
      ? Math.round(target)
      : previous < 0
        ? target
        : previous + (target - previous) * (1 - 0.84 ** step);
    if (stop && !dirty && previous === p && !drag && !turn) return;
    previous = p;
    dirty = false;
    const time = stop ? 0 : ms / 1000;
    const i = Math.min(3, Math.floor(p)),
      t = smooth(p - i);
    const aim = form ? 1 : 0;
    mix = stop ? aim : mix + (aim - mix) * (1 - 0.926 ** step);
    if (Math.abs(mix - aim) < 0.001) mix = aim;
    transition = stop ? 1 : Math.min(1, transition + 0.034 * step);
    const word = mix * (1 - smooth(p));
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
    const inference = 1 - smooth(Math.abs(p - 1));
    const kick = stop
      ? 0
      : Math.sin(Math.PI * Math.min(1, Math.max(0, time - burst) / 1.15)) ** 2;
    px += (x - px) * 0.06;
    py += (y - py) * 0.06;
    if (!drag) turn *= stop ? 0 : 0.94 ** step;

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
    mask.visible = explode < 0.999;
    if (mask.visible) {
      mask.scale.setScalar(1 - explode);
      const attr = geometry.attributes.position;
      for (let j = 0; j < tiles.length; j++)
        attr.array[j] = tiles[j] + offsets[j] * (explode * 2 + kick * 0.23);
      attr.needsUpdate = true;
    }
    const system = smooth(p - 1) * (1 - smooth(p - 2));
    armature.visible = system > 0.001;
    armature.scale.setScalar(system);
    mounts.forEach((m, j) =>
      m.rotation.set(
        0.48 + j * 0.95 + sin(time * 0.32 + j) * 0.42,
        time * (j % 2 ? 0.22 : -0.15) + j * 1.45,
        0.4 * j + time * 0.16,
      ),
    );
    const wave = sin(Math.PI * t) ** 2;
    for (let j = 0; j < N; j++) {
      const q = current[j].copy(shapes[i][j]).lerp(shapes[i + 1][j], t);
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
      const size = sizes[j] * (1 + kick * 0.6) * (1 - 0.44 * inference);
      o.rotation.set(j, time * 0.12 + j * 2, j * 0.14);
      put(dust, j, q, size * (1 - word) + word * (0.112 + generated * 0.068));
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
    const strength = (1 - word) * (1 - smooth(p - 2));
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
      (51 + inference * 6 + system * 4 + wave * 6 + word * 1.6) /
      Math.min(1, camera.aspect);
    renderer.render(scene, camera);
  }
  const axis = vec(0, 1, 0),
    horizontal = vec(1, 0, 0);
  frame(0);
  return (text, parts) => {
    transition = form && text ? 0 : 1;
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
