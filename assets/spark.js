import * as T from "./vendor/three.js";

// Each billboard follows a filament wrapped around a slowly deforming torus.
// An extra turn of the camera during the handoff carries the viewer through it.
export function spark(root, halo, logo, invalidate) {
  const field = new T.Group();
  root.add(field);
  const count = matchMedia("(max-width:760px)").matches ? 36000 : 72000;
  const clock = { value: 0 },
    opening = { value: 0 };
  const material = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { clock, opening });
    s.vertexShader = `
      uniform float clock,opening;
      varying vec2 local;
      varying vec3 fire;
      float hash(float a){return fract(sin(a)*43758.5453);}
      void main(){
        float id=float(gl_InstanceID);
        float seed=hash(id*13.27);
        float f=mod(id,143.)/143.;
        float u=6.2831853*(id/${count}.+f)+clock*(.09+.04*f);
        float v=f*6.2831853+2.*u+clock*.36+sin(u*3.+clock*.4)*.6;
        float d=2.45+.85*sin(u*3.+clock*.53)+.48*cos(u*5.-clock*.28);
        float scatter=pow(seed,9.)*4.5;
        float r=7.7+cos(v)*d+.8*sin(u*2.+clock*.47)+scatter*(hash(id)-.5);
        vec3 p=vec3(r*cos(u),r*sin(u),d*sin(v)+2.9*sin(u*2.+.5*clock)+scatter*(hash(id+5.)-.5));
        p.xy=mat2(.85,-.526,.526,.85)*p.xy;
        p.yz=mat2(.84,-.543,.543,.84)*p.yz;
        if(seed>.966)p*=1.+hash(id*2.)*1.4;
        p.z+=opening*(28.+seed*24.);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        local=position.xy*2.;
        float heat=.5+.5*cos(v+sin(u*2.+clock));
        float size=.038+.072*hash(id+73.)+.16*pow(seed,80.);
        mv.xy+=local*size;
        fire=mix(vec3(.48,.044,.004),vec3(1.,.37,.092),heat*heat)*(.12+hash(id+6.)*.78);
        if(seed>.966)fire=vec3(.68,.30,.12);
        fire*=mix(.19,1.,smoothstep(-6.,4.,p.z-opening*36.))*(1.-opening);
        gl_Position=projectionMatrix*mv;
      }`;
    s.fragmentShader = `
      varying vec2 local;
      varying vec3 fire;
      void main(){
        float d=dot(local,local);
        gl_FragColor=vec4(fire,exp(-5.*d));
      }`;
  };
  const motes = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, count);
  motes.frustumCulled = false;
  field.add(motes);
  const sun = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  field.add(sun);
  const center = new T.Mesh(
    new T.SphereGeometry(0.34, 32, 16),
    new T.MeshBasicMaterial({ color: 0xfff4dc }),
  );
  field.add(center);
  const ink = document.querySelector("#ink"),
    ctx = ink.getContext("2d"),
    trace = document.querySelector("#trace");
  trace.hidden = false;
  let path = [],
    down = false;
  function finish() {
    down = false;
    ink.parentElement.classList.remove("drawing");
    trace.textContent = "✎　Draw your signal";
    if (path.length < 3) return;
    const xs = path.map((p) => p[0]),
      ys = path.map((p) => p[1]);
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2,
      cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const scale =
      17 /
      Math.max(
        1,
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys),
      );
    logo.forEach((q, i) => {
      const t = (i / logo.length) * (path.length - 1),
        a = path[Math.floor(t)],
        b = path[Math.floor(t) + 1],
        k = t % 1;
      q.set(
        (a[0] + (b[0] - a[0]) * k - cx) * scale + 0.3 * Math.sin(i),
        (cy - a[1] - (b[1] - a[1]) * k) * scale + 0.3 * Math.cos(i),
        0.55 * Math.sin(i * 17),
      );
    });
    trace.textContent = "✎　Redraw signal";
    document.querySelector("#about .label").textContent =
      "The human · Your signal returns";
    invalidate();
    document.querySelector("#awake").scrollIntoView();
  }
  trace.onclick = () => {
    if (ink.parentElement.classList.contains("drawing")) {
      path = [];
      finish();
      return;
    }
    ink.parentElement.classList.add("drawing");
    ink.width = ink.clientWidth;
    ink.height = ink.clientHeight;
    trace.textContent = "Draw one stroke · Cancel ×";
    ctx.strokeStyle = "#ffcf96";
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#ff5500";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
  };
  ink.onpointerdown = (e) => {
    ink.setPointerCapture(e.pointerId);
    down = true;
    path = [[e.offsetX, e.offsetY]];
    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
  };
  ink.onpointermove = (e) => {
    if (!down || path.length >= 4096) return;
    const [x, y] = path.at(-1);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
    path.push([e.offsetX, e.offsetY]);
  };
  ink.onpointerup = finish;
  ink.onpointercancel = () => {
    path = [];
    finish();
  };
  return (time, amount, kick) => {
    field.visible = amount < 0.999;
    field.scale.setScalar(1 + kick * 0.12);
    if (amount > 0.5 && ink.parentElement.classList.contains("drawing")) {
      path = [];
      finish();
    }
    clock.value = time;
    opening.value = amount;
    field.rotation.set(
      0.17 * Math.sin(time * 0.25),
      0.24 * Math.sin(time * 0.32),
      0.08 * time + amount * 2,
    );
    sun.scale.setScalar(6 + Math.sin(time * 2) + kick * 5);
    sun.material.opacity = 1 - amount;
    center.scale.setScalar((1 - amount) * (1 + kick));
  };
}
