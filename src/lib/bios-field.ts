type FieldHandle = { stop: () => void };

const VS = `#version 300 es
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec3 iPos;
layout(location=3) in vec3 iScl;
layout(location=4) in float iA;
uniform mat4 uVP;
out vec3 vN; out vec3 vW; out float vA;
void main(){
  vec3 w=aP*iScl+iPos;
  vW=w; vN=aN; vA=iA;
  gl_Position=uVP*vec4(w,1.0);
}`;

const FS = `#version 300 es
precision mediump float;
in vec3 vN; in vec3 vW; in float vA;
uniform vec3 uCam; uniform vec3 uFog; uniform vec3 uGlow; uniform float uAdd;
out vec4 o;
void main(){
  float ndl=0.32+0.68*max(dot(normalize(vN),normalize(vec3(0.25,0.85,0.35))),0.0);
  float dist=length(uCam-vW);
  float fog=clamp((dist-5.0)/16.0,0.0,1.0);
  vec3 lit=uGlow*ndl;
  vec3 col=mix(lit,uFog,fog);
  float a=vA*(1.0-fog*0.82);
  if(uAdd>0.5){ o=vec4(col*a*0.55,a*0.35); }
  else { o=vec4(col,a); }
}`;

const PVS = `#version 300 es
layout(location=0) in vec3 aP;
layout(location=1) in float aA;
uniform mat4 uVP; uniform float uDpr;
out float vA; out float vF;
uniform vec3 uCam;
void main(){
  vA=aA;
  float dist=length(uCam-aP);
  vF=clamp((dist-3.0)/14.0,0.0,1.0);
  gl_Position=uVP*vec4(aP,1.0);
  gl_PointSize=mix(2.4,1.1,vF)*uDpr;
}`;

const PFS = `#version 300 es
precision mediump float;
in float vA; in float vF;
uniform vec3 uGlow;
out vec4 o;
void main(){
  vec2 p=gl_PointCoord*2.0-1.0;
  float d=dot(p,p);
  if(d>1.0) discard;
  float a=vA*(1.0-vF)*smoothstep(1.0,0.15,d);
  o=vec4(uGlow,a);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || "shader");
  }
  return sh;
}

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || "link");
  }
  return p;
}

function mul(a: Float32Array, b: Float32Array) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

function persp(fovy: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan(fovy / 2);
  const o = new Float32Array(16);
  o[0] = f / aspect;
  o[5] = f;
  o[10] = (far + near) / (near - far);
  o[11] = -1;
  o[14] = (2 * far * near) / (near - far);
  return o;
}

function lookAt(eye: number[], target: number[], up: number[]) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  let xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  const o = new Float32Array(16);
  o[0] = xx; o[1] = yx; o[2] = zx;
  o[4] = xy; o[5] = yy; o[6] = zy;
  o[8] = xz; o[9] = yz; o[10] = zz;
  o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  o[15] = 1;
  return o;
}

const CUBE = new Float32Array([
  -0.5,-0.5, 0.5, 0,0,1,  0.5,-0.5, 0.5, 0,0,1,  0.5, 0.5, 0.5, 0,0,1,
  -0.5,-0.5, 0.5, 0,0,1,  0.5, 0.5, 0.5, 0,0,1, -0.5, 0.5, 0.5, 0,0,1,
   0.5,-0.5,-0.5, 0,0,-1, -0.5,-0.5,-0.5, 0,0,-1, -0.5, 0.5,-0.5, 0,0,-1,
   0.5,-0.5,-0.5, 0,0,-1, -0.5, 0.5,-0.5, 0,0,-1,  0.5, 0.5,-0.5, 0,0,-1,
  -0.5, 0.5, 0.5, 0,1,0,  0.5, 0.5, 0.5, 0,1,0,  0.5, 0.5,-0.5, 0,1,0,
  -0.5, 0.5, 0.5, 0,1,0,  0.5, 0.5,-0.5, 0,1,0, -0.5, 0.5,-0.5, 0,1,0,
  -0.5,-0.5,-0.5, 0,-1,0,  0.5,-0.5,-0.5, 0,-1,0,  0.5,-0.5, 0.5, 0,-1,0,
  -0.5,-0.5,-0.5, 0,-1,0,  0.5,-0.5, 0.5, 0,-1,0, -0.5,-0.5, 0.5, 0,-1,0,
   0.5,-0.5, 0.5, 1,0,0,  0.5,-0.5,-0.5, 1,0,0,  0.5, 0.5,-0.5, 1,0,0,
   0.5,-0.5, 0.5, 1,0,0,  0.5, 0.5,-0.5, 1,0,0,  0.5, 0.5, 0.5, 1,0,0,
  -0.5,-0.5,-0.5,-1,0,0, -0.5,-0.5, 0.5,-1,0,0, -0.5, 0.5, 0.5,-1,0,0,
  -0.5,-0.5,-0.5,-1,0,0, -0.5, 0.5, 0.5,-1,0,0, -0.5, 0.5,-0.5,-1,0,0,
]);

type Body = {
  x: number; y: number; z: number;
  sx: number; sy: number; sz: number;
  a: number;
  ox: number; oy: number; oz: number;
  dx: number; dy: number;
  homeX: number; homeZ: number;
};

export function startBiosField(canvas: HTMLCanvasElement): FieldHandle {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: true,
    powerPreference: "low-power",
    premultipliedAlpha: true,
  });
  if (!gl) throw new Error("webgl2");

  const cubeProg = program(gl, VS, FS);
  const speckProg = program(gl, PVS, PFS);
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  const cubeBuf = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
  gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);

  const bodies: Body[] = [];
  const towers = [
    [-3.4, -1.6, 6, 0.46], [-2.1, 0.8, 4, 0.4], [-0.6, -2.2, 7, 0.5],
    [1.1, 0.2, 5, 0.42], [2.6, -1.3, 8, 0.48], [3.5, 1.1, 4, 0.38],
    [-3.8, 1.8, 3, 0.36], [0.2, 2.1, 5, 0.4],
  ];
  for (const [x, z, h, s] of towers) {
    for (let i = 0; i < h; i++) {
      bodies.push({
        x, y: -1.6 + i * (s * 0.92), z,
        sx: s, sy: s * 0.86, sz: s,
        a: 0.52 + (i / h) * 0.28,
        ox: 0, oy: 0, oz: 0, dx: 0, dy: 0,
        homeX: x, homeZ: z,
      });
    }
  }
  const specks: Body[] = [];
  for (let i = 0; i < 42; i++) {
    const x = (Math.random() - 0.5) * 10;
    const y = Math.random() * 5 - 1.2;
    const z = (Math.random() - 0.5) * 8;
    specks.push({
      x, y, z, sx: 1, sy: 1, sz: 1, a: 0.35 + Math.random() * 0.4,
      ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, homeX: x, homeZ: z,
    });
  }

  const inst = gl.createBuffer()!;
  const speckBuf = gl.createBuffer()!;
  const instData = new Float32Array(bodies.length * 7);
  const speckData = new Float32Array(specks.length * 4);

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  gl.bufferData(gl.ARRAY_BUFFER, instData.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 28, 0);
  gl.vertexAttribDivisor(2, 1);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 28, 12);
  gl.vertexAttribDivisor(3, 1);
  gl.enableVertexAttribArray(4);
  gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 28, 24);
  gl.vertexAttribDivisor(4, 1);

  const speckVao = gl.createVertexArray()!;
  gl.bindVertexArray(speckVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, speckBuf);
  gl.bufferData(gl.ARRAY_BUFFER, speckData.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);

  const uCube = {
    vp: gl.getUniformLocation(cubeProg, "uVP"),
    cam: gl.getUniformLocation(cubeProg, "uCam"),
    fog: gl.getUniformLocation(cubeProg, "uFog"),
    glow: gl.getUniformLocation(cubeProg, "uGlow"),
    add: gl.getUniformLocation(cubeProg, "uAdd"),
  };
  const uSpeck = {
    vp: gl.getUniformLocation(speckProg, "uVP"),
    cam: gl.getUniformLocation(speckProg, "uCam"),
    glow: gl.getUniformLocation(speckProg, "uGlow"),
    dpr: gl.getUniformLocation(speckProg, "uDpr"),
  };

  const fog = [0.03, 0.045, 0.08];
  const glow = [0.72, 0.86, 0.96];
  let pointerX = 0, pointerY = 0, hasPointer = false;
  let running = true, visible = true, frame = 0, last = performance.now();
  let angle = 0.4;
  const dprCap = 1.5;

  const onPointer = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    pointerX = ((ev.clientX - r.left) / r.width) * 2 - 1;
    pointerY = ((ev.clientY - r.top) / r.height) * 2 - 1;
    hasPointer = true;
  };
  const onLeave = () => { hasPointer = false; };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  window.addEventListener("pointerleave", onLeave);

  const resize = () => {
    const parent = canvas.parentElement;
    const w = parent?.clientWidth || canvas.clientWidth || 1;
    const h = parent?.clientHeight || canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
  }, { threshold: 0.02 });
  io.observe(canvas);

  const onVis = () => { running = document.visibilityState !== "hidden"; };
  document.addEventListener("visibilitychange", onVis);

  const pushBody = (b: Body, i: number, scaleMul: number) => {
    const o = i * 7;
    instData[o] = b.x + b.ox;
    instData[o + 1] = b.y + b.oy;
    instData[o + 2] = b.z + b.oz;
    instData[o + 3] = b.sx * scaleMul;
    instData[o + 4] = b.sy * scaleMul;
    instData[o + 5] = b.sz * scaleMul;
    instData[o + 6] = b.a;
  };

  const drift = (b: Body, px: number, pz: number, dt: number) => {
    let tx = 0, tz = 0;
    if (hasPointer) {
      const dx = b.homeX - px;
      const dz = b.homeZ - pz;
      const d = Math.hypot(dx, dz) + 0.001;
      const force = Math.max(0, 1.7 - d) * 0.55;
      tx = (dx / d) * force;
      tz = (dz / d) * force;
    }
    b.dx += (tx - b.dx) * Math.min(1, dt * 3.2);
    b.dy += (tz - b.dy) * Math.min(1, dt * 3.2);
    b.ox = b.dx;
    b.oz = b.dy;
    b.oy = Math.sin(angle * 1.4 + b.homeX) * 0.04;
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (!running || !visible) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    angle += dt * 0.07;
    const cam = [Math.sin(angle) * 8.4, 2.15, Math.cos(angle) * 8.4];
    const aspect = canvas.width / Math.max(1, canvas.height);
    const vp = mul(persp(0.72, aspect, 0.1, 40), lookAt(cam, [0, 0.6, 0], [0, 1, 0]));
    const px = pointerX * 4.2;
    const pz = pointerY * -3.2;
    for (const b of bodies) drift(b, px, pz, dt);
    for (const s of specks) {
      s.y += Math.sin(now * 0.0004 + s.homeX) * 0.0015;
      drift(s, px, pz, dt);
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);

    gl.useProgram(cubeProg);
    gl.uniformMatrix4fv(uCube.vp, false, vp);
    gl.uniform3fv(uCube.cam, cam);
    gl.uniform3fv(uCube.fog, fog);
    gl.uniform3fv(uCube.glow, glow);
    gl.bindVertexArray(vao);
    for (let i = 0; i < bodies.length; i++) pushBody(bodies[i], i, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, instData);
    gl.uniform1f(uCube.add, 0);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, bodies.length);

    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    for (let i = 0; i < bodies.length; i++) pushBody(bodies[i], i, 1.16);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, instData);
    gl.uniform1f(uCube.add, 1);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, bodies.length);

    for (let i = 0; i < specks.length; i++) {
      const s = specks[i];
      speckData[i * 4] = s.x + s.ox;
      speckData[i * 4 + 1] = s.y + s.oy;
      speckData[i * 4 + 2] = s.z + s.oz;
      speckData[i * 4 + 3] = s.a;
    }
    gl.useProgram(speckProg);
    gl.uniformMatrix4fv(uSpeck.vp, false, vp);
    gl.uniform3fv(uSpeck.cam, cam);
    gl.uniform3fv(uSpeck.glow, glow);
    gl.uniform1f(uSpeck.dpr, Math.min(window.devicePixelRatio || 1, dprCap));
    gl.bindVertexArray(speckVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, speckBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, speckData);
    gl.drawArrays(gl.POINTS, 0, specks.length);
    gl.depthMask(true);
  };
  frame = requestAnimationFrame(tick);

  return {
    stop() {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerleave", onLeave);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
