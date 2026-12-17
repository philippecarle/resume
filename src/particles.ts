// The background uses a triangular lattice. For the globe, Fibonacci indices
// give both evenly spaced points and their nearest neighbours on the sphere.
const nodes = 210;
const offsets = [1, 2, 3, 5, 8, 13, 21, 34];
const latitudes = 61;
const longitudes = 100;
const rings = 12;
const ringDots = 275;
const ringStart = nodes + latitudes * longitudes;
const particles = ringStart + rings * ringDots;
const lanes = 13;
const samples = 510;
const spacing = 70;
const rows = 9;

const vertex = `#version 300 es
layout(location = 0) in vec2 target;
uniform float time;
uniform float morph;
uniform vec3 pointer;
uniform vec2 viewport;
uniform vec3 globe;
uniform float scale;
uniform int layer;
uniform bool links;
out vec4 ink;
flat out int node;

const float tau = 6.2831853;
const int rows = ${rows};
const int nodeCount = ${nodes};
const int ringStart = ${ringStart};
const int steps[] = int[](${offsets.join(",")});

mat2 rotate(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

float random(int id) {
  uint x = uint(id) * 747796405u + 2891336453u;
  uint word = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  return float((word >> 22u) ^ word) / 4294967296.;
}

vec3 spectrum(float hue) {
  vec3 color = mix(vec3(1.,.52,.0), vec3(1.,.005,.36), smoothstep(.04,.46,hue));
  return mix(color, vec3(.62,.0,.98), smoothstep(.5,.96,hue));
}

vec2 attract(vec2 p, float radius) {
  vec2 delta = pointer.xy - p;
  float pull = pointer.z * exp(-dot(delta,delta)/(radius*radius));
  return p + pull * (.5*delta + .35*vec2(-delta.y, delta.x));
}

vec2 lattice(int id) {
  int row = id%rows;
  vec2 grid = vec2(float(id/rows)+.5*float(row%2)-1., float(row)-1.);
  vec2 phase = tau * vec2(random(id),random(id+8192));
  return attract(grid*vec2(${spacing}.,viewport.y/float(rows-3)) + 16.*cos(phase) + 8.*sin(phase+time*.32), 100.);
}

void background(int id) {
  int a = links ? id/6 : id;
  // Each cell contributes the edge to its right and two diagonals.
  int diagonal = (a % rows) % 2 == 0 ? 0 : rows;
  int offset = id%6 < 2 ? rows : diagonal + (id%6 < 4 ? 1 : -1);
  vec2 start = lattice(a);
  vec2 end = lattice(a+offset);
  vec2 p = links && id%2 == 1 ? end : start;
  float hue = .53+.34*sin(.008*p.x+.012*p.y+time*.09);
  float alpha = links ? .33*(1.-smoothstep(60.,116.,length(end-start))) : .48;
  float height = p.y/viewport.y;
  // Taper the mesh behind the smaller contact text and into the divider.
  alpha *= smoothstep(.06,.37,height)*(.42+.24*smoothstep(.54,.9,height));
  float size = 2.+4.*random(a+2000);
  node = 1;
  gl_PointSize = 3.*scale*size;
  gl_Position = vec4(2.*p/viewport-1.,0.,1.);
  ink = vec4(spectrum(hue),alpha);
}

// Nested ellipses carry pulses through the full width of the header.
void orbit(int id) {
  float lane = float(id%${lanes});
  float band = lane/${lanes - 1}.;
  float angle = (float(id/${lanes})/${samples}.-.5)*4.42;
  angle += .014*sin(.6*time+lane);
  vec2 p = vec2(.2 + (.53+.21*band)*cos(angle),.71+(.19+.38*band)*sin(angle));
  p.y += (.30-.23*band)*(p.x-.2);
  p = attract(p*viewport,100.);
  float pulse = pow(max(0.,cos(24.*angle+lane*35.-time*2.)),7.);
  float alpha = (.19+.20*pulse)*smoothstep(.09,.48,p.y/viewport.y)
                * mix(.43,1.,smoothstep(350.,1080.,viewport.x));
  float size = 1.32+.43*cos(1.7*lane)+1.22*pulse;
  node = 0;
  gl_PointSize = scale*size;
  gl_Position = vec4(2.*p/viewport-1.,0.,1.);
  ink = vec4(spectrum(.53+.45*sin(4.*angle+band*2.)),alpha);
}

vec3 sphere(int id) {
  float y = 2.*(float(id)+.5)/float(nodeCount)-1.;
  float angle = float(id)*2.399963 + time*.18;
  float r = sqrt(max(0.,1.-y*y));
  return vec3(r*cos(angle),y,r*sin(angle));
}

vec3 tilt(vec3 p) {
  p.yz = rotate(.30+.06*sin(.21*time))*p.yz;
  p.xy = rotate(.395+.08*sin(.16*time))*p.xy;
  return p;
}

void main() {
  int id = gl_VertexID;
  if (layer == 0) {
    background(id);
    return;
  }
  if (layer == 1) {
    orbit(id);
    return;
  }
  bool joint = links || id < nodeCount;
  bool ring = !links && id >= ringStart;
  float seed = random(id+80000);
  float size, alpha;
  vec3 p;
  if (links) {
    int pair = id/2;
    int a = pair%nodeCount;
    int b = a + steps[pair/nodeCount];
    vec3 start = sphere(a);
    vec3 end = sphere(b);
    p = id%2 == 0 ? start : end;
    float fade = b >= nodeCount ? 0. : 1.-smoothstep(.27,.37,length(start-end));
    size = 1.;
    alpha = .46*fade;
  } else if (joint) {
    p = sphere(id);
    size = 2.7+4.3*seed*seed;
    alpha = 1.;
  } else if (!ring) {
    // Bands of dots spin at slightly different speeds on each latitude.
    float latitude = (float((id-nodeCount)%${latitudes})/${latitudes - 1}.-.5)*3.10;
    float angle = float((id-nodeCount)/${latitudes})*tau/${longitudes}.+time*.18+.55*sin(4.*latitude+.33*time);
    p = vec3(cos(angle)*cos(latitude),sin(latitude),sin(angle)*cos(latitude));
    size = 1.4+1.05*seed;
    alpha = .84;
  } else {
    // Nested paths in the equatorial plane, occulted by the far side of the globe.
    float band = float((id-ringStart)%${rings});
    float r = 1.21+.054*band+.19*step(9.5,band);
    float angle = float((id-ringStart)/${rings})*tau/${ringDots}.+time*.52/pow(r,1.5)+.04*band;
    p = vec3(cos(angle),0.,sin(angle))*r;
    size = 1.1+.85*seed+(id%153 == 0 ? 5.8 : 0.);
    alpha = .9;
  }
  p = tilt(p);
  if (ring && p.z < 0.) alpha *= smoothstep(.97,1.03,length(p.xy));
  float depth = smoothstep(-.6,1.,p.z);
  if (!ring) alpha *= .11+.89*depth;
  if (joint) {
    alpha *= 1.-.88*morph;
  } else {
    float progress = smoothstep(.34*seed,.66+.34*seed,morph);
    p.xy = mix(p.xy,target+.014*vec2(sin(time+float(id)),cos(time*.8+float(id))),progress);
    alpha = mix(alpha,.83,progress);
  }
  float hue = .49+.32*p.x-.37*p.y+.086*sin(4.*p.y+.25*time)+.035*p.z;
  vec2 pos = globe.xy + p.xy*globe.z;
  pos = mix(pos,attract(pos,globe.z*.68),.63*(1.-morph));
  gl_Position = vec4(2.*pos/viewport-1.,0.,1.);
  node = joint ? 1 : 0;
  gl_PointSize = max(1.,size*(.78+.34*depth)*scale*pow(globe.z/111.,.68))*(joint ? 3. : 1.);
  ink = vec4(spectrum(hue),alpha);
}`;

const fragment = `#version 300 es
precision highp float;
uniform bool links;
in vec4 ink;
flat in int node;
out vec4 color;
void main() {
  float coverage = 1.;
  if (!links) {
    float d = length(gl_PointCoord-.5);
    coverage = node == 1 ? 1. - smoothstep(.098,.16,d) + .21*exp(-22.*d*d)
                         : 1. - smoothstep(.29,.5,d);
  }
  color = vec4(ink.rgb,ink.a*coverage);
}`;

// Sample the same Barlow letterforms used in the heading once, offscreen.
function monogram(initials: string) {
  const mask = document.createElement("canvas");
  mask.width = 256;
  mask.height = 144;
  const ctx = mask.getContext("2d")!;
  ctx.font = "800 180px Barlow, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(initials, 128, 135, 240);
  const pixels = ctx.getImageData(0, 0, 256, 144).data;
  const filled = [];
  for (let i = 0; i < pixels.length / 4; i++) {
    if (pixels[i * 4 + 3] > 128) filled.push(i);
  }
  const coordinates = new Float32Array(particles * 2);
  for (let i = 0; i < particles; i++) {
    const pixel = filled[Math.floor(Math.random() * filled.length)];
    coordinates[i * 2] = ((pixel % 256) - 128) / 95;
    coordinates[i * 2 + 1] = (72 - Math.floor(pixel / 256)) / 95;
  }
  return coordinates;
}

function renderer(canvas: HTMLCanvasElement, reveal: HTMLButtonElement) {
  const gl = canvas.getContext("webgl2", { antialias: true });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    monogram(canvas.dataset.initials!),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  );
  const progress = gl.getUniformLocation(program, "morph");
  const clock = gl.getUniformLocation(program, "time");
  const pointer = gl.getUniformLocation(program, "pointer");
  const links = gl.getUniformLocation(program, "links");
  const scale = gl.getUniformLocation(program, "scale");
  const layer = gl.getUniformLocation(program, "layer");
  const viewport = gl.getUniformLocation(program, "viewport");
  const globe = gl.getUniformLocation(program, "globe");
  let cells = 0;

  const network = (points: number, edges: number) => {
    gl.uniform1i(links, 1);
    gl.drawArrays(gl.LINES, 0, edges * 2);
    gl.uniform1i(links, 0);
    gl.drawArrays(gl.POINTS, 0, points);
  };

  return {
    resize() {
      // The overlay tracks the full header. The button anchors the globe,
      // including when the grid moves it above the portrait on phones.
      const box = canvas.getBoundingClientRect();
      const orbit = reveal.getBoundingClientRect();
      const density = Math.min(1.65, 3200 / box.width);
      const width = Math.round(box.width * density);
      const height = Math.round(box.height * density);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform1f(scale, density);
      gl.uniform2f(viewport, box.width, box.height);
      gl.uniform3f(
        globe,
        orbit.left - box.left + orbit.width / 2,
        box.bottom - orbit.bottom + orbit.height / 2,
        orbit.height * 0.356,
      );
      cells = (Math.ceil(box.width / spacing) + 3) * rows;
    },
    draw(time: number, x: number, y: number, pull: number, morph: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(clock, time);
      gl.uniform1f(progress, morph);
      gl.uniform3f(pointer, x, y, pull);

      gl.uniform1i(layer, 0);
      network(cells, cells * 3);
      gl.uniform1i(layer, 1);
      gl.drawArrays(gl.POINTS, 0, lanes * samples);
      gl.uniform1i(layer, 2);
      network(particles, nodes * offsets.length);
    },
  };
}

function animate(canvas: HTMLCanvasElement) {
  const reveal = canvas.closest("button")!;
  const motion = document.querySelector<HTMLButtonElement>(".motion")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const print = matchMedia("print");
  const masthead = canvas.closest<HTMLElement>(".masthead")!;
  let scene: ReturnType<typeof renderer>;
  let visible = false;
  let paused = false;
  let frame = 0;
  let previous = 0;
  let time = 0;
  let revealAt = -10;
  let x = 0,
    y = 0,
    pull = 0;
  let pointerX = 0,
    pointerY = 0,
    strength = 0;

  function paint() {
    const age = time - revealAt;
    const morph = Math.max(0, Math.min(1, age, 3.6 - age));
    scene?.draw(time, x, y, pull, morph);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = now - previous;
    if (elapsed < 32) return;
    previous = now;
    const delta = Math.min(elapsed / 1000, 0.08);
    time += delta;
    const ease = 1 - Math.exp(-delta * 9);
    x += (pointerX - x) * ease;
    y += (pointerY - y) * ease;
    pull += (strength - pull) * ease;
    paint();
  }

  function resize() {
    if (!scene || !visible || document.hidden || reveal.hidden) return;
    scene.resize();
    paint();
  }

  function update() {
    cancelAnimationFrame(frame);
    if (!reduce.matches && !print.matches && visible)
      scene ??= renderer(canvas, reveal);
    reveal.hidden = motion.hidden = reduce.matches || print.matches || !scene;
    if (!visible || document.hidden || reveal.hidden) return;
    resize();
    if (!paused) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  masthead.addEventListener("pointermove", (event) => {
    if (reveal.hidden || event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    pointerX = event.clientX - box.left;
    pointerY = box.bottom - event.clientY;
    strength = 0.95;
  });
  masthead.addEventListener("pointerleave", () => {
    strength = 0;
  });
  reveal.addEventListener("click", () => {
    if (paused) {
      revealAt = time - revealAt < 3.6 ? -10 : time - 1;
      paint();
    } else if (time - revealAt >= 3.6) revealAt = time;
  });
  motion.addEventListener("click", () => {
    paused = !paused;
    motion.toggleAttribute("data-paused", paused);
    motion.setAttribute(
      "aria-label",
      paused ? "Play animation" : "Pause animation",
    );
    update();
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    scene = undefined;
    cancelAnimationFrame(frame);
    reveal.hidden = motion.hidden = true;
  });
  canvas.addEventListener("webglcontextrestored", update);
  reduce.addEventListener("change", update);
  print.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(reveal);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(masthead);
}

const canvas = document.querySelector<HTMLCanvasElement>(".particles canvas");
if (canvas) document.fonts.ready.then(() => animate(canvas));
