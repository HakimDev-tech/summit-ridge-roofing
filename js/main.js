(function () {
  "use strict";

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Accessible mobile navigation
  const menuButton = document.getElementById("menuButton");
  const mobileNav = document.getElementById("mobileNav");

  function setMenu(open) {
    if (!menuButton || !mobileNav) return;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    mobileNav.hidden = !open;
  }

  if (menuButton && mobileNav) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      setMenu(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuButton.focus();
      }
    });
  }

  // Interactive roofing system comparison tabs
  const SYSTEMS = {
    metal: {
      tag: "System 01 / Metal",
      exposure: "High Wind & Snow",
      title: "Standing-Seam Steel",
      desc: "Interlocking vertical panels with concealed fasteners keep exposed sealants to a minimum while shedding rain and winter snow cleanly.",
      profile: '1.5"–1.75" vertical seam',
      maint: "Fastener checks & snow guards",
      fit: "Modern gables & exposed ridges",
    },
    shingle: {
      tag: "System 02 / Shingle",
      exposure: "All-Season Versatility",
      title: "Architectural Shingle",
      desc: "Multi-layer laminated asphalt shingles deliver strong curb balance, straightforward repairs, and wide ventilation compatibility.",
      profile: "Dimensional laminated tab",
      maint: "Flashing review & debris clearing",
      fit: "Complex residential rooflines",
    },
    slate: {
      tag: "System 03 / Composite",
      exposure: "Impact & Freeze-Thaw",
      title: "Composite Slate",
      desc: "Engineered polymer-mineral tiles replicate split stone depth at lower structural weight than quarried slate.",
      profile: "Textured bevel tile",
      maint: "Annual visual & valley check",
      fit: "Traditional & coastal homes",
    },
  };

  const tabs = document.querySelectorAll(".system-tab");
  const fields = {
    tag: document.getElementById("sysTag"),
    exposure: document.getElementById("sysExposure"),
    title: document.getElementById("sysTitle"),
    desc: document.getElementById("sysDesc"),
    profile: document.getElementById("sysProfile"),
    maint: document.getElementById("sysMaint"),
    fit: document.getElementById("sysFit"),
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-system");
      const data = SYSTEMS[key];
      if (!data) return;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      Object.keys(fields).forEach((k) => {
        if (fields[k]) fields[k].textContent = data[k];
      });
    });
  });

  // Scroll-reveal choreography
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revealObs.observe(el));
  }

  // Lightweight native WebGL ambient ridge shader in hero
  const canvas = document.getElementById("heroShader");
  if (!canvas || prefersReduced) return;

  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return;

  const vsSource = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
  `;
  const fsSource = `
    precision mediump float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uMouse;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes.xy;
      vec2 p = uv * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
      float t = uTime * 0.08;
      float n1 = fbm(p * 2.2 + vec2(t, -t * 0.6) + uMouse * 0.18);
      float n2 = fbm(p * 3.8 - vec2(t * 0.5, t * 0.3) + n1 * 0.8);
      float ridge = smoothstep(0.28, 0.85, n2);
      vec3 deep = vec3(0.031, 0.043, 0.063);
      vec3 cobalt = vec3(0.145, 0.388, 0.922);
      vec3 ice = vec3(0.490, 0.827, 0.988);
      vec3 col = mix(deep, cobalt, ridge * 0.42);
      col += ice * pow(ridge, 3.0) * 0.18;
      float vig = smoothstep(1.05, 0.25, length((uv - vec2(0.75, 0.45)) * vec2(1.2, 1.4)));
      gl_FragColor = vec4(col, vig * 0.55);
    }
  `;

  function compile(type, src) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "uRes");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uMouse = gl.getUniformLocation(program, "uMouse");

  let targetX = 0;
  let targetY = 0;
  let mx = 0;
  let my = 0;
  let visible = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(canvas.clientWidth, 1);
    const h = Math.max(canvas.clientHeight, 1);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener(
    "pointermove",
    (e) => {
      targetX = (e.clientX / window.innerWidth) * 2 - 1;
      targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    ).observe(canvas);
  }

  const start = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    mx += (targetX - mx) * 0.04;
    my += (targetY - my) * 0.04;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uMouse, mx, my);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  requestAnimationFrame(frame);
})();
