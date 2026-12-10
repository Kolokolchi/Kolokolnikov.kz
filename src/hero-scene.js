import * as THREE from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';

// Site tokens (public/styles.css): ink, chalk, the label grey, the three accents and their bright steps.
const INK = '#0b0c0e';
const CHALK = '#f4f2ec';
const FAINT = '#8a8e94';
const ACCENTS = [
  { face: '#4aafff', bright: '#a9d9ff' },
  { face: '#b1ed45', bright: '#daff98' },
  { face: '#ff9549', bright: '#ffd0a9' },
];

const TAU = Math.PI * 2;
const FAR = 1e4;
const DEPTH = 0.74;
const CURVE_SEGMENTS = 40;
// Resting pose (pitch, yaw, roll): three quarters, the blade's tip towards the viewer.
const BASE_POSE = [0.16, -0.5, -0.035];
// The story: a flat drawing, lifted into a wireframe, filled in, then set in motion.
const INTRO = { draw: 1.05, drawStarts: [0.1, 0.22, 0.4, 0.16], marks: [0.7, 1.5], lift: [1.35, 2.45], form: [2.3, 3.35], end: 3.6 };
const SWEEP = { travel: 1.7, lag: 0.45 };
const SPRING = { stiffness: 120, damping: 7.7, bounce: 0.28 };

const clamp = THREE.MathUtils.clamp;
const ramp = (value, from, to) => clamp((value - from) / (to - from), 0, 1);
const smooth = value => value * value * (3 - 2 * value);
const unit = ([x, y]) => [(x - 650) / 190, (570 - y) / 190];

function meet(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]];
  const s = [d[0] - c[0], d[1] - c[1]];
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
  return [a[0] + r[0] * t, a[1] + r[1] * t];
}

// The second K is two parts, a leg and the long blade. In the brand paths their common edge is drawn
// twice, a unit or two apart, which is invisible in a flat fill and a visible slit in a solid. Here
// both contours pass through the same two points, so the joint has no gap and no overlap.
const JOINT_HEEL = [601, 687];
const JOINT_TOE = meet([1180, 225], JOINT_HEEL, [695, 609], [1005, 913]);
const JOINT = [unit(JOINT_HEEL), unit(JOINT_TOE)];

// The four brand contours (scripts/brand.mjs). `push` is where a part goes when the mark is struck,
// `lean` how it turns on the way.
const PIECES = [
  { accent: false, layer: 0, push: [-0.62, 0.42, -0.66], lean: [-0.16, -0.2, 0.05],
    path: [[155, 830], [309, 481], [552, 347], [442, 565]] },
  { accent: false, layer: 0, push: [0, -0.75, -0.45], lean: [0.18, -0.14, -0.04],
    path: [[117, 914], { q: [240, 735], to: [445, 611] }, [744, 912], [580, 912], [411, 739]] },
  { accent: true, layer: 0.05, jointed: true, push: [0.42, -0.6, 0.68], lean: [0.14, 0.16, 0.03],
    path: [JOINT_HEEL, JOINT_TOE, [1005, 913], [820, 913]] },
  { accent: true, layer: 0.05, jointed: true, push: [0.8, 0.47, 0.37], lean: [-0.05, 0.1, -0.02],
    path: [[155, 830], { q: [570, 438], to: [1180, 225] }, JOINT_TOE, JOINT_HEEL, [540, 626], [820, 430], { q: [450, 603], to: [155, 830] }] },
];

// cubic-bezier(.77, 0, .175, 1): deliberate acceleration and a precise landing.
function assemblyEase(value) {
  const x = clamp(value, 0, 1);
  if (x === 0 || x === 1) return x;
  let low = 0;
  let high = 1;
  let t = x;
  for (let i = 0; i < 13; i += 1) {
    const inverse = 1 - t;
    const position = 3 * inverse * inverse * t * 0.77 + 3 * inverse * t * t * 0.175 + t * t * t;
    if (position < x) low = t;
    else high = t;
    t = (low + high) * 0.5;
  }
  return t * t * (3 - 2 * t);
}

// A colour between a token and the ink, mixed the way a designer would mix it (in sRGB).
function shade(hex, amount) {
  const channel = (value, index) => parseInt(value.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  const mix = index => channel(hex, index) + (channel(INK, index) - channel(hex, index)) * amount;
  return new THREE.Color().setRGB(mix(0), mix(1), mix(2), THREE.SRGBColorSpace);
}

// Face, the lit, middle and dark walls, and the colour of a cut.
const tones = (face, cut) => [shade(face, 0), shade(face, 0.3), shade(face, 0.56), shade(face, 0.78), shade(cut, 0)];

function tracePiece(spec) {
  const shape = new THREE.Shape();
  const corners = [];
  const curves = [];
  spec.path.forEach((item, index) => {
    const point = unit(item.to || item);
    if (index === 0) shape.moveTo(...point);
    else if (item.q) {
      const control = unit(item.q);
      curves.push([corners[corners.length - 1], control, point]);
      shape.quadraticCurveTo(...control, ...point);
    } else shape.lineTo(...point);
    corners.push(point);
  });
  shape.closePath();
  // The same points the extrusion uses, so the drawing lies exactly on the solid's edges.
  const outline = shape.getPoints(CURVE_SEGMENTS);
  if (outline[outline.length - 1].equals(outline[0])) outline.pop();
  return { shape, corners, curves, outline };
}

// A solid with hard edges. The two walls of the joint go to the end of the buffer: they are drawn
// only while the parts are apart, so the assembled K is one closed shell.
function buildSolid(shape, layer, jointed) {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, steps: 1, bevelEnabled: false, curveSegments: CURVE_SEGMENTS });
  geometry.translate(0, 0, layer - DEPTH / 2);
  geometry.deleteAttribute('uv');
  geometry.clearGroups();
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const onJoint = index => JOINT.some(([x, y]) => Math.abs(position.getX(index) - x) < 1e-5 && Math.abs(position.getY(index) - y) < 1e-5);
  const shell = [];
  const joint = [];
  for (let index = 0; index < position.count; index += 3) {
    const wall = Math.abs(normal.getZ(index)) < 0.5;
    const target = jointed && wall && onJoint(index) && onJoint(index + 1) && onJoint(index + 2) ? joint : shell;
    target.push(index, index + 1, index + 2);
  }
  const order = shell.concat(joint);
  for (const attribute of [position, normal]) {
    const source = attribute.array.slice();
    order.forEach((from, to) => {
      for (let axis = 0; axis < 3; axis += 1) attribute.array[to * 3 + axis] = source[from * 3 + axis];
    });
    attribute.needsUpdate = true;
  }
  geometry.userData.shell = shell.length;
  return geometry;
}

// The front contour in short segments (it is drawn progressively), then the back contour and the
// edges that join them at the corners.
function buildWire(outline, corners, front, back) {
  const face = [];
  const rest = [];
  outline.forEach((from, index) => {
    const to = outline[(index + 1) % outline.length];
    const parts = Math.max(1, Math.ceil(from.distanceTo(to) / 0.07));
    for (let part = 0; part < parts; part += 1) {
      const a = part / parts;
      const b = (part + 1) / parts;
      face.push(from.x + (to.x - from.x) * a, from.y + (to.y - from.y) * a, front, from.x + (to.x - from.x) * b, from.y + (to.y - from.y) * b, front);
    }
    rest.push(from.x, from.y, back, to.x, to.y, back);
    if (corners.some(([x, y]) => Math.abs(from.x - x) < 1e-9 && Math.abs(from.y - y) < 1e-9)) rest.push(from.x, from.y, front, from.x, from.y, back);
  });
  return { face, rest };
}

const POSTER_VERTEX = /* glsl */`
  varying vec3 vNormal;
  varying float vAcross;
  varying float vCap;
  void main() {
    vNormal = normalMatrix * normal;
    vAcross = position.x;
    vCap = normal.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Flat poster colour: the face is the token itself, the walls take one of three steps by their
// direction, and whatever is seen from inside (through a cut) is the cut colour. Between the two
// band edges nothing is drawn: that is where the drawing shows.
const POSTER_FRAGMENT = /* glsl */`
  uniform vec2 uBand;
  uniform vec3 uLight;
  uniform vec3 uNow[5];
  uniform vec3 uWas[5];
  varying vec3 vNormal;
  varying float vAcross;
  varying float vCap;
  void main() {
    if (vAcross > uBand.x && vAcross < uBand.y) discard;
    int tone = 4;
    if (gl_FrontFacing) {
      if (vCap > 0.5) tone = 0;
      else if (vCap < -0.5) tone = 1;
      else {
        float lit = dot(normalize(vNormal), uLight);
        tone = lit > 0.4 ? 1 : lit > -0.15 ? 2 : 3;
      }
    }
    gl_FragColor = vec4(mix(uNow[tone], uWas[tone], step(uBand.y, vAcross)), 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * The KK mark as a poster object: drawn as a line, lifted into a volume, filled with flat colour,
 * then left to be turned and struck. No models, textures or images.
 * The caller owns the visibility and reduced-motion policy through setPaused().
 */
export function createHeroScene(canvas, { hero = canvas?.parentElement, onHit, onLatch } = {}) {
  if (!canvas || !hero) return null;
  let renderer;
  let resizeObserver;
  let destroyed = false;
  let contextLost = false;
  let paused = false;
  let animationFrame = 0;
  let previousTime = null;
  let elapsed = 0;
  let story = 0;
  let width = 0;
  let height = 0;
  let scrollTarget = 0;
  let scrollPosition = 0;
  let ready = false;
  let palette = 0;
  let sweepStart = null;
  let nextStrike = INTRO.end + 5;
  let nextSweep = INTRO.end + 9.5;
  let latchArmed = false;
  let hoverDirty = false;
  let hoverClock = 0;
  let overMark = false;
  let press = null;
  let removeListeners = () => {};
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, targetX: 0, targetY: 0, clientX: 0, clientY: 0, inside: false };
  const spin = { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0 };
  const recoil = { z: 0, v: 0 };
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const resources = new Set();

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.localClippingEnabled = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 0, 11.2);

    const sculpture = new THREE.Group();
    const body = new THREE.Group();
    sculpture.add(body);
    scene.add(sculpture);

    // Band edges in mark space: the solid is drawn left of x and right of y, the drawing between.
    const band = new THREE.Vector2(FAR, FAR);
    const light = new THREE.Vector3(-0.45, 0.8, 0.4).normalize();
    const chalk = tones(CHALK, ACCENTS[0].bright);
    const inks = ACCENTS.map(accent => tones(accent.face, accent.bright));
    const poster = () => {
      const material = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        uniforms: {
          uBand: { value: band },
          uLight: { value: light },
          uNow: { value: Array.from({ length: 5 }, () => new THREE.Color()) },
          uWas: { value: Array.from({ length: 5 }, () => new THREE.Color()) },
        },
        vertexShader: POSTER_VERTEX,
        fragmentShader: POSTER_FRAGMENT,
      });
      resources.add(material);
      return material;
    };
    const chalkMaterial = poster();
    const accentMaterial = poster();

    const clipLow = new THREE.Plane();
    const clipHigh = new THREE.Plane();
    const stroke = (color, linewidth, options = {}) => {
      const material = new LineMaterial({ color, linewidth, alphaToCoverage: true, ...options });
      resources.add(material);
      return material;
    };
    const drawn = { clippingPlanes: [clipLow, clipHigh] };
    const contourMaterial = stroke(CHALK, 1.6, drawn);
    const depthMaterial = stroke(FAINT, 1.1, drawn);
    const guideMaterial = stroke(ACCENTS[0].face, 1.1, { ...drawn, dashed: true, dashSize: 0.075, gapSize: 0.055 });
    const handleMaterial = stroke(ACCENTS[0].face, 1.4, drawn);
    const frameMaterial = stroke(ACCENTS[0].bright, 1.2);
    const lines = (positions, material) => {
      const geometry = new LineSegmentsGeometry();
      geometry.setPositions(positions);
      resources.add(geometry);
      const object = new LineSegments2(geometry, material);
      if (material.dashed) object.computeLineDistances();
      object.userData.count = positions.length / 6;
      return object;
    };

    const silhouette = [];
    const meshes = [];
    const parts = PIECES.map(spec => {
      const { shape, corners, curves, outline } = tracePiece(spec);
      const front = spec.layer + DEPTH / 2;
      const back = spec.layer - DEPTH / 2;
      const geometry = buildSolid(shape, spec.layer, spec.jointed);
      resources.add(geometry);
      const group = new THREE.Group();
      group.matrixAutoUpdate = false;
      const mesh = new THREE.Mesh(geometry, spec.accent ? accentMaterial : chalkMaterial);
      mesh.userData.total = geometry.getAttribute('position').count;
      group.add(mesh);
      meshes.push(mesh);

      const wire = buildWire(outline, corners, front, back);
      const contour = lines(wire.face, contourMaterial);
      const depth = lines(wire.rest, depthMaterial);
      group.add(contour, depth);

      // The construction of each curve: its two tangents and the control point they meet in.
      const guides = [];
      const handles = [];
      const z = front + 0.004;
      for (const [from, control, to] of curves) {
        guides.push(from[0], from[1], z, control[0], control[1], z, control[0], control[1], z, to[0], to[1], z);
        const h = 0.05;
        const square = [[-h, -h], [h, -h], [h, h], [-h, h]];
        square.forEach(([x, y], index) => {
          const [nx, ny] = square[(index + 1) % 4];
          handles.push(control[0] + x, control[1] + y, z, control[0] + nx, control[1] + ny, z);
        });
        for (const anchor of [from, to]) {
          handles.push(anchor[0] - h, anchor[1], z, anchor[0] + h, anchor[1], z, anchor[0], anchor[1] - h, z, anchor[0], anchor[1] + h, z);
        }
      }
      const marks = curves.length ? [lines(guides, guideMaterial), lines(handles, handleMaterial)] : [];
      if (marks.length) group.add(...marks);
      body.add(group);

      const centre = new THREE.Vector3();
      for (const point of outline) centre.add(new THREE.Vector3(point.x, point.y, 0));
      centre.divideScalar(outline.length).setZ(spec.layer);
      outline.forEach((from, index) => {
        const to = outline[(index + 1) % outline.length];
        const steps = Math.max(1, Math.ceil(from.distanceTo(to) / 0.1));
        for (let step = 0; step < steps; step += 1) {
          const x = from.x + (to.x - from.x) * step / steps;
          const y = from.y + (to.y - from.y) * step / steps;
          silhouette.push(new THREE.Vector3(x, y, front), new THREE.Vector3(x, y, back));
        }
      });
      return {
        group, mesh, contour, depth, marks, centre, jointed: Boolean(spec.jointed),
        push: new THREE.Vector3(...spec.push).normalize(), lean: new THREE.Vector3(...spec.lean), s: 0, v: 0,
      };
    });

    const bounds = new THREE.Box3().setFromPoints(silhouette);
    const low = bounds.min.x - 0.35;
    const high = bounds.max.x + 0.35;
    // How tall the mark is at each x: the frame of a cutting plane hugs the section it cuts.
    const SLICES = 48;
    const span = bounds.max.x - bounds.min.x;
    const section = Array.from({ length: SLICES + 1 }, () => [Infinity, -Infinity]);
    for (const point of silhouette) {
      const at = (point.x - bounds.min.x) / span * SLICES;
      for (let slice = Math.max(0, Math.floor(at) - 1); slice <= Math.min(SLICES, Math.ceil(at) + 1); slice += 1) {
        section[slice][0] = Math.min(section[slice][0], point.y);
        section[slice][1] = Math.max(section[slice][1], point.y);
      }
    }
    section.forEach((range, slice) => {
      if (range[0] > range[1]) section[slice] = section[slice - 1] ?? [bounds.min.y, bounds.max.y];
    });
    // The cutting planes, shown as two frames around the mark: one unit tall, sized every frame.
    const frames = [0, 1].map(() => {
      const y0 = -0.5;
      const y1 = 0.5;
      const z0 = bounds.min.z - 0.12;
      const z1 = bounds.max.z + 0.12;
      const frame = lines([0, y0, z0, 0, y1, z0, 0, y1, z0, 0, y1, z1, 0, y1, z1, 0, y0, z1, 0, y0, z1, 0, y0, z0], frameMaterial);
      frame.visible = false;
      sculpture.add(frame);
      return frame;
    });

    function paint(target, index) {
      for (let tone = 0; tone < 5; tone += 1) {
        accentMaterial.uniforms[target].value[tone].copy(inks[index][tone]);
        chalkMaterial.uniforms[target].value[tone].copy(tone < 4 ? chalk[tone] : inks[index][4]);
      }
    }
    function paintLines(index) {
      guideMaterial.color.copy(inks[index][0]);
      handleMaterial.color.copy(inks[index][0]);
      frameMaterial.color.copy(inks[index][4]);
    }
    paint('uNow', 0);
    paint('uWas', 0);

    const composition = { x: 0, y: 0, scale: 1 };
    const basePose = new THREE.Euler(...BASE_POSE);
    const baseRotation = new THREE.Matrix4().makeRotationFromEuler(basePose);
    // The mark at rest, and the flat drawing it starts as (wider, because it faces the viewer).
    const turned = silhouette.map(point => point.clone().applyMatrix4(baseRotation))
      .concat(silhouette.filter((_, index) => index % 2 === 0).map(point => new THREE.Vector3(point.x, point.y, 0)));
    // The outermost points go first: a placement that leaves the free area is rejected at once.
    for (const pick of [(a, b) => a.x < b.x, (a, b) => a.x > b.x, (a, b) => a.y < b.y, (a, b) => a.y > b.y]) {
      const extreme = turned.reduce((best, point) => (pick(point, best) ? point : best));
      turned.splice(turned.indexOf(extreme), 1);
      turned.unshift(extreme);
    }
    const range = document.createRange();

    // A box in the hero's own coordinates, from layout offsets: the entrance animation of the
    // heading moves its lines, and the mark must be fitted to where they end up.
    function boxOf(element) {
      if (!element || !element.offsetWidth || !element.offsetHeight) return null;
      let left = 0;
      let top = 0;
      for (let node = element; node && node !== hero; node = node.offsetParent) {
        left += node.offsetLeft;
        top += node.offsetTop;
      }
      return { left, top, right: left + element.offsetWidth, bottom: top + element.offsetHeight };
    }

    // The largest mark that stays inside the hero's free area and off its text: the heading lines,
    // the description and the buttons are kept clear, on a phone as on a wide screen.
    function fit() {
      const worldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const worldWidth = worldHeight * camera.aspect;
      const focal = height / worldHeight * camera.position.z;
      const gutter = Math.max(14, width * 0.028);
      const labels = boxOf(hero.querySelector('.hero-top'));
      const header = document.querySelector('.site-header')?.getBoundingClientRect();
      const footer = boxOf(hero.querySelector('.hero-bottom'));
      const region = {
        left: gutter, right: width - gutter,
        top: (labels ? labels.bottom : header?.height || 60) + 12,
        bottom: (footer ? footer.top : height) - 12,
      };
      const blocks = [];
      for (const line of hero.querySelectorAll('h1 > span')) {
        const row = boxOf(line);
        if (!row) continue;
        range.selectNodeContents(line);
        const ink = range.getBoundingClientRect().width;
        const lineHeight = row.bottom - row.top;
        blocks.push({ left: row.left - 16, right: row.left + ink + 16, top: row.top + lineHeight * 0.04, bottom: row.bottom + lineHeight * 0.02 });
      }
      for (const selector of ['.hero-description', '.hero-actions']) {
        const box = boxOf(hero.querySelector(selector));
        if (box) blocks.push({ left: box.left - 14, right: box.right + 14, top: box.top - 14, bottom: box.bottom + 14 });
      }
      const wide = width >= 760 && width / height >= 0.82;
      const preferX = wide ? worldWidth * 0.22 : 0;
      const preferY = wide ? worldHeight * 0.05 : worldHeight * 0.2;
      const count = turned.length;
      const gain = new Float32Array(count);
      const offsetX = new Float32Array(count);
      const offsetY = new Float32Array(count);
      const step = worldWidth / 96;

      const place = scale => {
        for (let index = 0; index < count; index += 1) {
          const point = turned[index];
          gain[index] = focal / (camera.position.z - point.z * scale);
          offsetX[index] = width / 2 + point.x * scale * gain[index];
          offsetY[index] = height / 2 - point.y * scale * gain[index];
        }
        let best = null;
        let bestCost = Infinity;
        for (let y = -worldHeight / 2; y <= worldHeight / 2; y += step) {
          for (let x = -worldWidth / 2; x <= worldWidth / 2; x += step) {
            const cost = (x - preferX) ** 2 + (y - preferY) ** 2;
            if (cost >= bestCost) continue;
            let free = true;
            for (let index = 0; free && index < count; index += 1) {
              const px = offsetX[index] + x * gain[index];
              const py = offsetY[index] - y * gain[index];
              if (px < region.left || px > region.right || py < region.top || py > region.bottom) free = false;
              else for (const block of blocks) {
                if (px > block.left && px < block.right && py > block.top && py < block.bottom) { free = false; break; }
              }
            }
            if (free) { best = { x, y }; bestCost = cost; }
          }
        }
        return best;
      };

      let small = 0.08;
      let large = Math.min(1.35, worldWidth * (wide ? 0.58 : 0.82) / (bounds.max.x - bounds.min.x));
      let found = null;
      const first = place(large);
      if (first) found = { ...first, scale: large };
      else {
        for (let pass = 0; pass < 11; pass += 1) {
          const scale = (small + large) / 2;
          const spot = place(scale);
          if (spot) { found = { ...spot, scale }; small = scale; }
          else large = scale;
        }
      }
      if (found) Object.assign(composition, found);
      else Object.assign(composition, { x: preferX, y: preferY, scale: 0.3 });
    }

    function resize(force = false) {
      const frame = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(frame.width));
      const nextHeight = Math.max(1, Math.round(frame.height));
      if (!force && nextWidth === width && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fit();
    }

    // A knock: every part jumps along its own direction, the nearest one furthest.
    function strike(point, power) {
      for (const part of parts) {
        const near = point ? 1 / (1 + part.centre.distanceTo(point) * 0.8) : 0.4;
        part.v += power * (6.5 + 7 * near);
      }
    }

    function startSweep() {
      sweepStart = story;
      paint('uWas', palette);
      palette = (palette + 1) % ACCENTS.length;
      paint('uNow', palette);
      paintLines(palette);
    }

    function settle() {
      story = Math.max(story, INTRO.end);
      if (sweepStart !== null) {
        sweepStart = null;
        nextSweep = story + 13;
      }
      nextStrike = Math.max(nextStrike, story + 5);
      for (const part of parts) { part.s = 0; part.v = 0; }
      Object.assign(spin, { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0 });
      Object.assign(recoil, { z: 0, v: 0 });
      Object.assign(pointer, { x: 0, y: 0, vx: 0, vy: 0, targetX: 0, targetY: 0 });
      latchArmed = false;
      press = null;
      setHover(false);
      hero.classList.remove('mark-grab');
    }

    const rest = new THREE.Matrix4();
    const turn = new THREE.Matrix4();
    const away = new THREE.Vector3();
    const tilt = new THREE.Euler();
    function updateScene(dt) {
      if (dt > 0) {
        story += dt;
        if (story > INTRO.end) {
          if (story >= nextStrike) {
            nextStrike = story + 13;
            parts[3].v += 8;
            for (const part of parts.slice(0, 3)) part.v += 1.6;
          }
          if (sweepStart === null && story >= nextSweep) {
            nextSweep = story + 13;
            startSweep();
          }
        }
        const stepCount = Math.max(1, Math.ceil(dt / (1 / 120)));
        const step = dt / stepCount;
        for (let i = 0; i < stepCount; i += 1) {
          // A critically damped response to the cursor: mass 1, stiffness 100, damping 20.
          pointer.vx += ((pointer.targetX - pointer.x) * 100 - pointer.vx * 20) * step;
          pointer.vy += ((pointer.targetY - pointer.y) * 100 - pointer.vy * 20) * step;
          pointer.x += pointer.vx * step;
          pointer.y += pointer.vy * step;
          // Each part is a mass on a spring with a hard stop at its seat: it comes back and lands.
          for (const part of parts) {
            if (part.s === 0 && part.v === 0) continue;
            part.v += (-SPRING.stiffness * part.s - SPRING.damping * part.v) * step;
            part.s += part.v * step;
            if (part.s > 0) continue;
            const speed = -part.v;
            part.s = 0;
            part.v = speed > 0.9 ? speed * SPRING.bounce : 0;
            if (latchArmed && speed > 2) {
              latchArmed = false;
              onLatch?.();
            }
          }
          recoil.v += (-150 * recoil.z - 15 * recoil.v) * step;
          recoil.z += recoil.v * step;
          if (!press?.dragging) {
            // Let go, the mark is a damped pendulum: a strong flick takes it over the top, then it
            // swings back to face the viewer.
            spin.vYaw += (-16 * Math.sin(spin.yaw) - 4.6 * spin.vYaw) * step;
            spin.yaw += spin.vYaw * step;
            spin.vPitch += (-26 * spin.pitch - 7.5 * spin.vPitch) * step;
            spin.pitch += spin.vPitch * step;
          }
        }
        if (!press?.dragging && Math.abs(spin.yaw) > Math.PI) spin.yaw -= Math.sign(spin.yaw) * TAU;
        scrollPosition = THREE.MathUtils.damp(scrollPosition, scrollTarget, 4, dt);
      }

      const lift = assemblyEase(ramp(story, ...INTRO.lift));
      const breathing = Math.sin(elapsed * TAU / 12);
      sculpture.position.set(
        composition.x + pointer.x * 0.07,
        composition.y + breathing * 0.03 * lift - scrollPosition * 0.22,
        recoil.z,
      );
      sculpture.rotation.set(
        BASE_POSE[0] * lift + pointer.y * 0.09 + Math.sin(elapsed * TAU / 18) * 0.02 * lift + spin.pitch,
        BASE_POSE[1] * lift + pointer.x * 0.15 + Math.sin(elapsed * TAU / 16) * 0.06 * lift + scrollPosition * 0.13 + spin.yaw,
        BASE_POSE[2] * lift + Math.sin(elapsed * TAU / 18) * 0.012 * lift,
      );
      sculpture.scale.setScalar(composition.scale * (1 - scrollPosition * 0.035));
      body.scale.z = Math.max(lift, 0.002);

      if (story < INTRO.end) {
        const form = ramp(story, ...INTRO.form);
        if (form >= 1) band.set(FAR, FAR);
        else band.set(low + (high - low) * smooth(form), FAR);
      } else if (sweepStart !== null) {
        const time = story - sweepStart;
        if (time >= SWEEP.travel + SWEEP.lag) {
          sweepStart = null;
          band.set(FAR, FAR);
        } else {
          band.set(
            low + (high - low) * smooth(ramp(time, SWEEP.lag, SWEEP.lag + SWEEP.travel)),
            low + (high - low) * smooth(ramp(time, 0, SWEEP.travel)),
          );
        }
      } else band.set(FAR, FAR);

      const drawing = band.x < band.y;
      const jointOpen = parts[2].s > 0 || parts[3].s > 0;
      parts.forEach((part, index) => {
        if (part.s === 0) part.group.matrix.identity();
        else {
          // Turn about the part's own centre, then move it out.
          tilt.set(part.lean.x * part.s, part.lean.y * part.s, part.lean.z * part.s);
          away.copy(part.centre).addScaledVector(part.push, part.s);
          part.group.matrix.makeTranslation(away).multiply(turn.makeRotationFromEuler(tilt))
            .multiply(rest.makeTranslation(-part.centre.x, -part.centre.y, -part.centre.z));
        }
        part.mesh.geometry.setDrawRange(0, part.jointed && !jointOpen ? part.mesh.geometry.userData.shell : part.mesh.userData.total);
        const progress = smooth(ramp(story, INTRO.drawStarts[index], INTRO.drawStarts[index] + INTRO.draw));
        part.contour.geometry.instanceCount = Math.ceil(part.contour.userData.count * progress);
        part.contour.visible = drawing && progress > 0;
        part.depth.visible = drawing && lift > 0.02;
        const marked = smooth(ramp(story, ...INTRO.marks));
        for (const mark of part.marks) {
          mark.geometry.instanceCount = Math.ceil(mark.userData.count * marked);
          mark.visible = drawing && marked > 0;
        }
      });

      sculpture.updateMatrixWorld(true);
      clipLow.set(away.set(1, 0, 0), -band.x).applyMatrix4(sculpture.matrixWorld);
      clipHigh.set(away.set(-1, 0, 0), band.y).applyMatrix4(sculpture.matrixWorld);
      frames.forEach((frame, index) => {
        const edge = index ? band.y : band.x;
        frame.visible = edge > low + 0.02 && edge < high - 0.02;
        if (!frame.visible) return;
        const at = THREE.MathUtils.clamp((edge - bounds.min.x) / span * SLICES, 0, SLICES);
        const from = section[Math.floor(at)];
        const to = section[Math.ceil(at)];
        const bottom = THREE.MathUtils.lerp(from[0], to[0], at % 1) - 0.12;
        const top = THREE.MathUtils.lerp(from[1], to[1], at % 1) + 0.12;
        frame.position.set(edge, (top + bottom) / 2, 0);
        frame.scale.y = top - bottom;
      });
    }

    function draw() {
      if (destroyed || contextLost) return;
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        hero.classList.remove('scene-failed');
        hero.classList.add('scene-ready');
      }
    }

    const raycaster = new THREE.Raycaster();
    const aim = new THREE.Vector2();
    function touched(clientX, clientY) {
      const frame = canvas.getBoundingClientRect();
      aim.set((clientX - frame.left) / frame.width * 2 - 1, -((clientY - frame.top) / frame.height * 2 - 1));
      raycaster.setFromCamera(aim, camera);
      return raycaster.intersectObjects(meshes, false)[0] || null;
    }

    function setHover(value) {
      if (value === overMark) return;
      overMark = value;
      hero.classList.toggle('mark-hover', value);
    }

    function frame(time) {
      animationFrame = 0;
      if (paused || destroyed || contextLost) return;
      // Up to a quarter of a second per frame: the story keeps real time down to four frames a second,
      // and the springs stay stable because they are integrated in steps of 1/120 s.
      const dt = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.25);
      previousTime = time;
      elapsed += dt;
      updateScene(dt);
      draw();
      // The mark moves under a resting cursor, so the grab cursor is rechecked a few times a second.
      hoverClock += dt;
      if (pointer.inside && !press && (hoverDirty || hoverClock > 0.25)) {
        hoverDirty = false;
        hoverClock = 0;
        setHover(Boolean(touched(pointer.clientX, pointer.clientY)));
      }
      animationFrame = window.requestAnimationFrame(frame);
    }

    const busy = target => Boolean(target?.closest?.('a, button, input, select, textarea, label, summary, [role="button"]'));

    function pointerMove(event) {
      if (paused || destroyed || contextLost) return;
      if (press && event.pointerId === press.id) {
        const dx = event.clientX - press.lastX;
        const dy = event.clientY - press.lastY;
        press.travel = Math.max(press.travel, Math.hypot(event.clientX - press.startX, event.clientY - press.startY));
        if (!press.dragging && press.mouse && press.travel > 5) {
          press.dragging = true;
          hero.classList.add('mark-grab');
        }
        if (press.dragging) {
          const now = performance.now();
          const span = Math.max((now - press.lastTime) / 1000, 1 / 240);
          const yaw = dx * 0.0085;
          const pitch = clamp(spin.pitch + dy * 0.006, -1, 1) - spin.pitch;
          spin.yaw += yaw;
          spin.pitch += pitch;
          spin.vYaw = clamp(spin.vYaw * 0.5 + yaw / span * 0.5, -14, 14);
          spin.vPitch = clamp(spin.vPitch * 0.5 + pitch / span * 0.5, -8, 8);
          press.lastTime = now;
        }
        press.lastX = event.clientX;
        press.lastY = event.clientY;
        return;
      }
      if (!finePointer.matches || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      pointer.targetX = clamp((event.clientX - bounds.left) / bounds.width * 2 - 1, -1, 1);
      pointer.targetY = clamp((event.clientY - bounds.top) / bounds.height * 2 - 1, -1, 1);
      pointer.clientX = event.clientX;
      pointer.clientY = event.clientY;
      pointer.inside = !busy(event.target);
      if (!pointer.inside) setHover(false);
      hoverDirty = true;
    }

    function pointerLeave() {
      pointer.inside = false;
      setHover(false);
      if (paused) return;
      pointer.targetX = 0;
      pointer.targetY = 0;
    }

    function pointerDown(event) {
      if (paused || destroyed || contextLost || press || !event.isPrimary || event.button !== 0 || busy(event.target)) return;
      if (story < INTRO.form[0] || !touched(event.clientX, event.clientY)) return;
      const mouse = event.pointerType !== 'touch';
      press = {
        id: event.pointerId, mouse, dragging: false, travel: 0, time: performance.now(), lastTime: performance.now(),
        startX: event.clientX, startY: event.clientY, lastX: event.clientX, lastY: event.clientY,
      };
      if (!mouse) return;
      // A press on the mark starts a turn, not a text selection in the heading under it.
      event.preventDefault();
      try { hero.setPointerCapture(event.pointerId); } catch { /* The press still works without capture. */ }
      spin.vYaw = 0;
      spin.vPitch = 0;
    }

    function pointerUp(event) {
      if (!press || event.pointerId !== press.id) return;
      const done = press;
      press = null;
      hero.classList.remove('mark-grab');
      if (paused || destroyed || contextLost) return;
      if (done.dragging) {
        // Held still before the release: the mark stays where it was put and swings home.
        if (performance.now() - done.lastTime > 90) { spin.vYaw = 0; spin.vPitch = 0; }
        return;
      }
      if (done.travel > 10 || performance.now() - done.time > 600) return;
      const hit = touched(event.clientX, event.clientY);
      if (!hit) return;
      const point = sculpture.worldToLocal(hit.point.clone());
      strike(point, 1);
      spin.vYaw -= clamp(point.x / 2.8, -1, 1) * 2.6;
      spin.vPitch += clamp(point.y / 1.8, -1, 1) * 1.8;
      recoil.v -= 2.4;
      latchArmed = true;
      onHit?.();
    }

    function pointerCancel(event) {
      if (!press || event.pointerId !== press.id) return;
      press = null;
      hero.classList.remove('mark-grab');
    }

    function scroll() {
      if (paused || destroyed) return;
      const bounds = hero.getBoundingClientRect();
      scrollTarget = clamp(-bounds.top / Math.max(bounds.height, 1), 0, 1);
    }

    function resized() {
      if (destroyed || contextLost) return;
      resize();
      updateScene(0);
      if (paused) draw();
    }

    function lost(event) {
      event.preventDefault();
      contextLost = true;
      previousTime = null;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      ready = false;
      hero.classList.remove('scene-ready');
      hero.classList.add('scene-failed');
    }

    function restored() {
      if (destroyed) return;
      contextLost = false;
      try {
        resize(true);
        updateScene(0);
        draw();
        if (!paused) animationFrame = window.requestAnimationFrame(frame);
      } catch {
        contextLost = true;
        hero.classList.remove('scene-ready');
        hero.classList.add('scene-failed');
      }
    }

    hero.addEventListener('pointermove', pointerMove, { passive: true });
    hero.addEventListener('pointerleave', pointerLeave, { passive: true });
    hero.addEventListener('pointerdown', pointerDown);
    hero.addEventListener('pointerup', pointerUp);
    hero.addEventListener('pointercancel', pointerCancel);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resized, { passive: true });
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    removeListeners = () => {
      hero.removeEventListener('pointermove', pointerMove);
      hero.removeEventListener('pointerleave', pointerLeave);
      hero.removeEventListener('pointerdown', pointerDown);
      hero.removeEventListener('pointerup', pointerUp);
      hero.removeEventListener('pointercancel', pointerCancel);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resized);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(resized);
      resizeObserver.observe(canvas);
    }

    resize();
    scroll();
    updateScene(0);
    draw();
    animationFrame = window.requestAnimationFrame(frame);
    // The heading changes width when the display font arrives; the mark is fitted to it again.
    document.fonts?.ready.then(() => {
      if (destroyed || contextLost) return;
      resize(true);
      updateScene(0);
      if (paused) draw();
    });

    return {
      // `settle` is for a visitor who wants no motion: the finished mark, at rest.
      setPaused(value, { settle: still = false } = {}) {
        if (destroyed) return;
        const next = Boolean(value);
        if (next && still && !contextLost) {
          settle();
          updateScene(0);
          draw();
        }
        if (next === paused) return;
        paused = next;
        previousTime = null;
        if (paused) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = 0;
          press = null;
          setHover(false);
          hero.classList.remove('mark-grab');
        } else if (!contextLost) {
          resize();
          scroll();
          animationFrame = window.requestAnimationFrame(frame);
        }
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        window.cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();
        removeListeners();
        hero.classList.remove('scene-ready', 'mark-hover', 'mark-grab');
        for (const resource of resources) resource.dispose();
        renderer.dispose();
      },
    };
  } catch (error) {
    window.cancelAnimationFrame(animationFrame);
    resizeObserver?.disconnect();
    removeListeners();
    for (const resource of resources) resource.dispose();
    renderer?.dispose();
    hero.classList.remove('scene-ready', 'mark-hover', 'mark-grab');
    console.warn('The hero uses its static brand fallback because WebGL is unavailable.', error);
    return null;
  }
}
