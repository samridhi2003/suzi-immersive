/* ============================================================
   SUZI — fluid gradient hero (raw WebGL, fullscreen quad)
   Domain-warped fbm in brand pinks over warm off-white,
   with a mouse-reactive warp lens.
   ============================================================ */

(function () {
  const canvas = document.getElementById("gl");
  if (!canvas) return;

  const gl =
    canvas.getContext("webgl", { antialias: false, alpha: false }) ||
    canvas.getContext("experimental-webgl");

  if (!gl) {
    document.documentElement.classList.add("no-webgl");
    return;
  }

  const VERT = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG = `
    precision highp float;

    uniform vec2  uRes;
    uniform float uTime;
    uniform vec2  uMouse;     // smoothed, in uv space
    uniform float uMouseVel;  // smoothed pointer speed
    uniform float uScroll;    // 0..1 progress out of hero

    // --- brand palette ---
    const vec3 BASE   = vec3(1.000, 0.973, 0.996); // #fff8fe
    const vec3 CREAM  = vec3(0.984, 0.980, 0.957); // #fbfaf4
    const vec3 PINK   = vec3(1.000, 0.302, 0.663); // #ff4da9
    const vec3 BLUSH  = vec3(1.000, 0.749, 0.914); // #ffbfe9
    const vec3 ROSE   = vec3(1.000, 0.600, 0.839); // #ff99d6
    const vec3 SKY    = vec3(0.706, 0.847, 1.000); // #b4d8ff
    const vec3 BUTTER = vec3(1.000, 0.933, 0.725); // #ffeeb9

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.0 + vec2(7.3, 2.8);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      vec2 p = uv;
      p.x *= uRes.x / uRes.y;

      float t = uTime * 0.06;

      // mouse lens — space bends toward the pointer
      vec2 m = uMouse;
      m.x *= uRes.x / uRes.y;
      vec2 toM = p - m;
      float md = length(toM);
      float lens = exp(-md * md * 5.0);
      p -= normalize(toM + 1e-4) * lens * (0.10 + uMouseVel * 0.25);

      // domain warping — the "liquid"
      vec2 q = vec2(
        fbm(p * 1.4 + vec2(0.0, t)),
        fbm(p * 1.4 + vec2(5.2, 1.3 - t))
      );
      vec2 r = vec2(
        fbm(p * 1.4 + 2.4 * q + vec2(1.7, 9.2) + t * 0.7),
        fbm(p * 1.4 + 2.4 * q + vec2(8.3, 2.8) - t * 0.5)
      );
      float f = fbm(p * 1.4 + 3.2 * r);

      // layered tint fields
      vec3 col = mix(BASE, CREAM, smoothstep(0.2, 0.8, uv.y));

      float pinkField = smoothstep(0.32, 0.78, f + q.y * 0.32);
      col = mix(col, BLUSH, pinkField * 0.85);

      float roseField = smoothstep(0.5, 0.92, fbm(p * 2.0 + r * 1.6 - t));
      col = mix(col, ROSE, roseField * 0.7);

      float hotField = smoothstep(0.62, 0.98, f * r.x + q.x * 0.25);
      col = mix(col, PINK, hotField * 0.8);

      // whisper of sky + butter, top corners
      float skyField = smoothstep(0.55, 0.95, fbm(p * 1.1 - vec2(t * 0.5, -t * 0.3) + 4.0));
      col = mix(col, SKY, skyField * 0.22 * smoothstep(0.4, 1.0, uv.y));
      float butterField = smoothstep(0.6, 0.95, fbm(p * 1.3 + vec2(t, 11.0)));
      col = mix(col, BUTTER, butterField * 0.12 * (1.0 - uv.y));

      // mouse adds heat where it travels
      col = mix(col, PINK, lens * (0.12 + uMouseVel * 0.45));

      // vignette toward readable left-side text zone
      float readability = smoothstep(0.95, 0.25, uv.x) * smoothstep(-0.1, 0.45, uv.y);
      col = mix(col, BASE, readability * 0.55);

      // settle to cream as the user scrolls away
      col = mix(col, CREAM, uScroll * 0.85);

      // fine grain
      col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    document.documentElement.classList.add("no-webgl");
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = {
    res: gl.getUniformLocation(prog, "uRes"),
    time: gl.getUniformLocation(prog, "uTime"),
    mouse: gl.getUniformLocation(prog, "uMouse"),
    mouseVel: gl.getUniformLocation(prog, "uMouseVel"),
    scroll: gl.getUniformLocation(prog, "uScroll"),
  };

  // capped DPR — the shader is soft, full res is wasted heat
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);

  function resize() {
    const w = canvas.clientWidth * DPR;
    const h = canvas.clientHeight * DPR;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  window.addEventListener("resize", resize);

  // smoothed pointer state
  const mouse = { x: 0.7, y: 0.6, tx: 0.7, ty: 0.6, vel: 0, tvel: 0 };

  window.addEventListener("pointermove", (e) => {
    const nx = e.clientX / window.innerWidth;
    const ny = 1.0 - e.clientY / window.innerHeight;
    mouse.tvel = Math.min(
      1.0,
      Math.hypot(nx - mouse.tx, ny - mouse.ty) * 18.0
    );
    mouse.tx = nx;
    mouse.ty = ny;
  });

  // scroll progress out of the hero (set by main.js, falls back to raw scroll)
  window.__suziHeroScroll = 0;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let start = performance.now();
  let raf;

  function frame(now) {
    raf = requestAnimationFrame(frame);

    // stop burning GPU once the hero is gone
    if (window.__suziHeroScroll >= 1) return;

    resize();

    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    mouse.vel += (mouse.tvel - mouse.vel) * 0.04;
    mouse.tvel *= 0.94;

    const t = reduceMotion ? 0 : (now - start) / 1000;

    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, t);
    gl.uniform2f(u.mouse, mouse.x, mouse.y);
    gl.uniform1f(u.mouseVel, mouse.vel);
    gl.uniform1f(u.scroll, window.__suziHeroScroll);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  resize();
  raf = requestAnimationFrame(frame);

  let pausedAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pausedAt = performance.now();
      cancelAnimationFrame(raf);
    } else {
      start += performance.now() - pausedAt;
      raf = requestAnimationFrame(frame);
    }
  });
})();
