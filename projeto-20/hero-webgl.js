(() => {
  const hero = document.querySelector('.p20-hero');
  let canvas = document.querySelector('.p20-hero-particles');
  if (!hero || !canvas || !matchMedia('(min-width: 781px) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return;
  const fallback = () => { canvas.replaceWith(canvas.cloneNode()); };
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
    return shader;
  };
  const vertex = compile(gl.VERTEX_SHADER, `
    attribute vec2 a_position;
    attribute float a_size;
    attribute float a_angle;
    attribute float a_alpha;
    uniform vec2 u_resolution;
    uniform float u_dpr;
    varying float v_angle;
    varying float v_alpha;
    void main() {
      vec2 p = a_position / u_resolution * 2.0 - 1.0;
      gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
      gl_PointSize = a_size * u_dpr;
      v_angle = a_angle;
      v_alpha = a_alpha;
    }
  `);
  const fragment = compile(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying float v_angle;
    varying float v_alpha;
    void main() {
      vec2 p = gl_PointCoord - .5;
      float c = cos(v_angle), s = sin(v_angle);
      vec2 q = mat2(c, -s, s, c) * p;
      float d = length(q * vec2(1.0, 1.8));
      float alpha = (1.0 - smoothstep(.28, .48, d)) * v_alpha;
      gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
    }
  `);
  if (!vertex || !fragment) { fallback(); return; }
  const program = gl.createProgram(); gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { fallback(); return; }
  gl.useProgram(program);
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const stride = 5 * Float32Array.BYTES_PER_ELEMENT;
  for (const [name, size, offset] of [['a_position', 2, 0], ['a_size', 1, 2], ['a_angle', 1, 3], ['a_alpha', 1, 4]]) {
    const location = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset * Float32Array.BYTES_PER_ELEMENT);
  }
  const resolution = gl.getUniformLocation(program, 'u_resolution');
  const pixelRatio = gl.getUniformLocation(program, 'u_dpr');
  let width = 0, height = 0, particles = [], data, visible = true, lastTime = 0;
  let pointerActive = false, mouseX = 0, mouseY = 0, focusX = 0, focusY = 0;
  // Sampling with a minimum separation gives an irregular field without grid lines.
  const makeParticles = () => {
    const spacing = Math.max(19, Math.min(27, width / 53));
    const cell = spacing / Math.SQRT2, cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
    const grid = new Int32Array(cols * rows).fill(-1), result = [], active = [];
    const add = (x, y) => { const i = result.length; result.push({ x, y, px:x, py:y, size:.2, seed:Math.random(), phase:Math.random() * 6.283 }); active.push(i); grid[Math.floor(y / cell) * cols + Math.floor(x / cell)] = i; };
    add(Math.random() * (width - .01), Math.random() * (height - .01));
    while (active.length && result.length < 3500) {
      const slot = Math.floor(Math.random() * active.length), base = result[active[slot]]; let found = false;
      for (let attempt = 0; attempt < 20; attempt++) {
        const angle = Math.random() * Math.PI * 2, distance = spacing * (1 + Math.random());
        const x = base.x + Math.cos(angle) * distance, y = base.y + Math.sin(angle) * distance;
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        const gx = Math.floor(x / cell), gy = Math.floor(y / cell); let valid = true;
        for (let yy = Math.max(0, gy - 2); yy <= Math.min(rows - 1, gy + 2) && valid; yy++) for (let xx = Math.max(0, gx - 2); xx <= Math.min(cols - 1, gx + 2); xx++) {
          const index = grid[yy * cols + xx]; if (index >= 0 && Math.hypot(result[index].x - x, result[index].y - y) < spacing) { valid = false; break; }
        }
        if (valid) { add(x, y); found = true; break; }
      }
      if (!found) { active[slot] = active[active.length - 1]; active.pop(); }
    }
    particles = result; data = new Float32Array(particles.length * 5);
  };
  const resize = () => {
    const rect = hero.getBoundingClientRect(); width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    const dpr = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(resolution, width, height); gl.uniform1f(pixelRatio, dpr);
    focusX = mouseX = width * .5; focusY = mouseY = height * .48; makeParticles();
  };
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mouseX = e.clientX - r.left; mouseY = e.clientY - r.top; pointerActive = true; });
  hero.addEventListener('pointerleave', () => { pointerActive = false; });
  window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(hero);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); resize();
  const draw = ms => {
    if (visible && !document.hidden) {
      const t = ms / 1000, delta = Math.min((ms - (lastTime || ms)) / 16.67, 3);
      const goalX = pointerActive ? mouseX : width * (.5 + .08 * Math.sin(t * .27));
      const goalY = pointerActive ? mouseY : height * (.48 + .06 * Math.cos(t * .31));
      const follow = 1 - Math.pow(pointerActive ? .975 : .987, delta);
      focusX += (goalX - focusX) * follow; focusY += (goalY - focusY) * follow;
      const radius = Math.min(width, height) * (.20 + .025 * Math.sin(t) + .012 * Math.cos(t * 3));
      const influence = Math.min(width, height) * .19;
      const ease = 1 - Math.pow(.8, delta);
      particles.forEach((p, i) => {
        const dx = p.x - focusX, dy = p.y - focusY, dist = Math.hypot(dx, dy) || 1;
        const ring = Math.exp(-Math.pow((dist - radius) / influence, 2));
        const fieldX = Math.sin(p.y * .007 + t * .32) * Math.cos(p.x * .004 - t * .2) * 9;
        const fieldY = Math.cos(p.x * .007 - t * .28) * Math.sin(p.y * .005 + t * .22) * 9;
        const waveX = Math.sin(p.x * .023 + t * 1.9) * 5;
        const waveY = Math.cos(p.y * .023 + t * 1.5) * 5;
        const push = ring * 52;
        const tx = p.x + fieldX + waveX + dx / dist * push;
        const ty = p.y + fieldY + waveY + dy / dist * push;
        p.px += (tx - p.px) * ease; p.py += (ty - p.py) * ease;
        const targetSize = .9 + p.seed * 1.1 + ring * (2.3 + p.seed);
        p.size += (targetSize - p.size) * ease;
        const j = i * 5; data[j] = p.px; data[j + 1] = p.py; data[j + 2] = p.size; data[j + 3] = Math.atan2(dy, dx) + .25 * Math.sin(t * .5 + p.phase); data[j + 4] = Math.min(.9, .25 + p.seed * .3 + ring * .4);
      });
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, particles.length);
    }
    lastTime = ms; requestAnimationFrame(draw);
  };
  window.mirevaWebGLParticles = true; requestAnimationFrame(draw);
})();
