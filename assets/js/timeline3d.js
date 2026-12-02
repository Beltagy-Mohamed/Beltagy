import * as THREE from '../vendor/three/three.module.min.js';
import { clamp01, holdPullProgress, arcProgress, scrollProgress, chapterScrollTop, damp, nearestSampleIndices, cardDimensions, viewOffset } from './timeline-math.mjs';

const BRAND = '#e00020';
const ARC_SAMPLES = 3000;
const CAMERA_LAG = 9;

function roundedShape(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function roundedGeometry(width, height) {
  const geometry = new THREE.ShapeGeometry(roundedShape(width, height, .24), 8);
  const positions = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < positions.count; i++) uv.setXY(i, positions.getX(i) / width + .5, positions.getY(i) / height + .5);
  return geometry;
}

// Deterministic particles make captures/reinitialization comparable, not random biography.
function randomSource() {
  let seed = 0x62f19a;
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}

function titleCanvas(chapter, family, rtl) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 704;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('timeline-canvas-unavailable');
  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, '#62000e');
  gradient.addColorStop(.6, BRAND);
  gradient.addColorStop(1, '#9d0016');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = 'rgba(255,255,255,.16)';
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(820, 140, 330, 240, -.5, 0, Math.PI * 2);
  context.stroke();
  context.direction = rtl ? 'rtl' : 'ltr';
  context.textAlign = rtl ? 'right' : 'left';
  context.fillStyle = '#fff';
  context.font = `600 30px ${family}`;
  const edge = rtl ? 948 : 76;
  context.fillText(chapter.date, edge, 112, 872);
  context.font = `700 ${rtl ? 59 : 60}px ${family}`;
  const words = chapter.title.split(/\s+/u);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > 872) { lines.push(line); line = word; }
    else line = candidate;
  }
  if (line) lines.push(line);
  // The complete title remains in the accessible HTML card, never replaced by canvas.
  for (let i = 0; i < Math.min(lines.length, 4); i++) context.fillText(lines[i], edge, 270 + i * 86, 872);
  return canvas;
}

/**
 * Native-scroll WebGL enhancement. Loader owns HTML, focus, loading and fallback UI.
 * onActive(index) runs only on chapter changes; onFailure(reason) runs at most once.
 */
export async function initTimeline3D({ section, canvas, chapters, onActive, onFailure } = {}) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const cleanups = [];
  const panels = [];
  const rings = [];
  const beads = [];
  let renderer;
  let scene;
  let camera;
  let context;
  let destroyed = false;
  let failure = null;
  let frame = null;
  let running = false;
  let raw = 0;
  let q = 0;
  let active = -1;
  let theme = '';
  let lastTime = 0;
  let width = 1;
  let height = 1;
  let stageHeight = 1;
  let sectionHeight = 1;
  let sectionTop = 0;
  let stickyInset = 0;
  let inView = false;
  let layoutDirty = true;
  let initialized = false;
  let cardScale = 1;
  let curve;
  let anchorUs = [];
  let anchors = [];
  let curveLength = 1;
  let dust;
  let paper;
  let grid;
  let light;
  let glowMaterial;
  let shadowMaterial;
  let dustMaterial;
  let paperMaterial;
  let stage;
  let overlay;
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const print = window.matchMedia('print');
  const target = new THREE.Vector3();
  const cameraTarget = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const smoothedLook = new THREE.Vector3();
  const geometry = (value) => { geometries.add(value); return value; };
  const material = (value) => { materials.add(value); return value; };
  const texture = (value) => { textures.add(value); return value; };

  function listen(targetObject, event, handler, options) {
    targetObject.addEventListener(event, handler, options);
    cleanups.push(() => targetObject.removeEventListener(event, handler, options));
  }

  function stop() {
    if (frame !== null) window.cancelAnimationFrame(frame);
    frame = null;
    running = false;
    lastTime = 0;
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stop();
    for (const cleanup of cleanups.splice(0)) cleanup();
    scene?.clear();
    paper?.dispose();
    for (const value of textures) value.dispose();
    for (const value of geometries) value.dispose();
    for (const value of materials) value.dispose();
    textures.clear();
    geometries.clear();
    materials.clear();
    panels.length = 0;
    rings.length = 0;
    beads.length = 0;
    renderer?.dispose();
  }

  function fail(reason) {
    if (failure || destroyed) return;
    failure = reason;
    destroy();
    if (typeof onFailure === 'function') {
      // A consumer callback must not turn a handled WebGL fallback into an uncaught error.
      try { onFailure(reason); } catch { /* Consumer owns its fallback UI. Resources are already released. */ }
    }
  }

  function updateTheme() {
    if (destroyed || !scene) return;
    const saved = root.dataset.theme;
    const next = saved === 'dark' || saved === 'light' ? saved : systemTheme.matches ? 'dark' : 'light';
    if (next === theme) return;
    theme = next;
    const dark = theme === 'dark';
    const background = dark ? '#141417' : '#f7f7f8';
    scene.background.set(background);
    scene.fog.color.set(background);
    dustMaterial.color.set(dark ? '#dddde1' : '#797982');
    dustMaterial.opacity = dark ? .32 : .22;
    paper.visible = !dark;
    paperMaterial.color.set('#b9b9c2');
    grid.material.color.set(dark ? '#71717a' : '#b3b3bd');
    grid.material.opacity = dark ? .11 : .17;
    glowMaterial.opacity = dark ? .085 : .05;
    shadowMaterial.opacity = dark ? .32 : .16;
    light.intensity = dark ? 22 : 30;
  }

  function measure() {
    if (destroyed) return;
    const sectionRect = section.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    sectionTop = sectionRect.top + window.scrollY;
    sectionHeight = sectionRect.height;
    stageHeight = stageRect.height || window.innerHeight;
    raw = scrollProgress(stageRect.top, sectionRect.top, sectionHeight, stageHeight);
    inView = stageRect.width > 0 && stageRect.height > 0 && stageRect.bottom > 0 && stageRect.top < window.innerHeight && sectionRect.bottom > 0;
    if (!layoutDirty || !camera) return;
    width = Math.max(1, Math.round(stageRect.width || section.clientWidth || window.innerWidth));
    height = Math.max(1, Math.round(stageHeight));
    const mobile = width < 768;
    stickyInset = parseFloat(getComputedStyle(stage).top) || 0;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = mobile ? 70 : 55;
    const visibleCard = overlay.querySelector('[data-card].is-active, [data-card][aria-hidden="false"]') || overlay.querySelector('[data-card]');
    let bounds = overlay.getBoundingClientRect();
    const cardBounds = visibleCard?.getBoundingClientRect();
    if (cardBounds?.width && cardBounds.height) bounds = cardBounds;
    const offset = viewOffset(width, height, bounds.width && bounds.height ? {left: bounds.left - stageRect.left, top: bounds.top - stageRect.top, width: bounds.width, height: bounds.height} : null);
    camera.setViewOffset(width, height, offset.x, offset.y, width, height);
    camera.updateProjectionMatrix();
    const frustumHeight = 2 * CAMERA_LAG * Math.tan(camera.fov * Math.PI / 360);
    const availableWidth = width - 2 * Math.abs(offset.x);
    const availableHeight = height - 2 * Math.abs(offset.y);
    cardScale = Math.max(.2, Math.min(1, frustumHeight * camera.aspect * availableWidth / width * .82 / 5.8, frustumHeight * availableHeight / height * .78 / 5.2));
    for (let i = 0; i < panels.length; i++) {
      panels[i].group.scale.setScalar(cardScale);
      panels[i].group.position.y = anchors[i].y + 1.9 * cardScale;
    }
    dust.geometry.setDrawRange(0, mobile ? 900 : 1800);
    paper.count = mobile ? 500 : 1200;
    layoutDirty = false;
  }

  function updateCamera(snap, dt) {
    const progress = holdPullProgress(q, chapters.length);
    const u = arcProgress(progress, anchorUs);
    curve.getPointAt(u, target);
    curve.getPointAt(clamp01(u - CAMERA_LAG / curveLength), cameraTarget);
    cameraTarget.y += 1.8;
    lookTarget.copy(target);
    lookTarget.y += 1.1 * cardScale;
    if (snap) {
      camera.position.copy(cameraTarget);
      smoothedLook.copy(lookTarget);
    } else {
      // q already damps position at 4.5; the gaze follows independently at 3.
      camera.position.copy(cameraTarget);
      smoothedLook.lerp(lookTarget, 1 - Math.exp(-3 * dt));
    }
    camera.lookAt(smoothedLook);
    light.position.copy(camera.position);
    const chapterPosition = progress * (chapters.length - 1);
    for (let i = 0; i < panels.length; i++) {
      const proximity = Math.max(0, 1 - Math.abs(chapterPosition - i));
      // The native path crosses each panel: fade its face before near clipping
      // magnifies it into a full-screen wall hiding the rope and next chapter.
      const clearance = clamp01((camera.position.z - panels[i].group.position.z - 1.5) / 4);
      panels[i].image.material.opacity = (.18 + .82 * proximity) * clearance;
      panels[i].frame.material.opacity = (.2 + .7 * proximity) * clearance;
      const pulse = 1 + .12 * proximity;
      rings[i].scale.setScalar(pulse);
      beads[i].material.emissiveIntensity = .35 + proximity * 1.4;
    }
    const next = Math.min(chapters.length - 1, Math.max(0, Math.round(chapterPosition)));
    if (next !== active) {
      active = next;
      if (typeof onActive === 'function') onActive(next);
    }
  }

  function shouldRun() {
    return initialized && !destroyed && inView && !document.hidden && !reduced.matches && !print.matches;
  }

  function render(time) {
    frame = null;
    if (!shouldRun()) { stop(); return; }
    running = true;
    const resumed = lastTime === 0;
    const dt = lastTime ? Math.min(.1, Math.max(0, (time - lastTime) / 1000)) : 0;
    lastTime = time;
    try {
      q = resumed ? raw : damp(q, raw, 4.5, dt);
      updateCamera(resumed, dt);
      if (destroyed) return;
      dust.rotation.z = Math.sin(time * .00006) * .025;
      renderer.render(scene, camera);
    } catch {
      fail('render-failed');
      return;
    }
    if (shouldRun()) frame = window.requestAnimationFrame(render);
  }

  function wake() {
    if (destroyed) return;
    if (!shouldRun()) { stop(); return; }
    if (frame === null) { running = true; frame = window.requestAnimationFrame(render); }
  }

  function scroll() {
    measure();
    wake();
  }

  function resize() {
    layoutDirty = true;
    measure();
    wake();
  }

  function motionChanged() {
    if (reduced.matches || print.matches) fail(reduced.matches ? 'reduced-motion' : 'print');
  }

  function imageSource(chapter) {
    const source = new URL(chapter.img, document.baseURI);
    // Keep the full-resolution desktop composition. On phones, share the photo
    // the browser selected for this exact fallback article, not an unrelated img.
    if (window.innerWidth >= 768) return source.href;
    const fallback = section.closest('[data-journey]')?.querySelector('[data-journey-fallback]');
    const article = document.getElementById(chapter.id);
    if (!fallback?.contains(article) || !article.hasAttribute('data-journey-chapter')) return source.href;
    for (const image of article.querySelectorAll('.journey-photo img')) {
      try {
        if (new URL(image.getAttribute('src'), document.baseURI).href !== source.href || !image.currentSrc) continue;
        const selected = new URL(image.currentSrc, document.baseURI);
        if (selected.origin === source.origin && /^https?:$/u.test(selected.protocol) &&
            !selected.username && !selected.password && !selected.hash && selected.search === source.search &&
            (selected.pathname === source.pathname || selected.pathname.replace(/-\d+(?=\.[^./]+$)/u, '') === source.pathname)) return selected.href;
      } catch { /* An unsuitable responsive candidate must not replace the validated source. */ }
    }
    return source.href;
  }

  function imageTexture(source) {
    const map = texture(source.tagName === 'CANVAS' ? new THREE.CanvasTexture(source) : new THREE.Texture(source));
    map.colorSpace = THREE.SRGBColorSpace;
    map.needsUpdate = true;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return map;
  }

  async function upgradeImage(chapter, panel) {
    try {
      const image = await loadImage(imageSource(chapter));
      if (!image || destroyed) return;
      const map = imageTexture(image);
      const {width: cardWidth, height: cardHeight} = cardDimensions(image.naturalWidth / image.naturalHeight, 5.8, 4.2);
      const nextGeometry = geometry(roundedGeometry(cardWidth, cardHeight));
      const previousMap = panel.image.material.map;
      const previousGeometry = panel.image.geometry;
      panel.image.material.map = map;
      panel.image.geometry = nextGeometry;
      panel.frame.geometry = nextGeometry;
      panel.frame.scale.set((cardWidth + .1) / cardWidth, (cardHeight + .1) / cardHeight, 1);
      textures.delete(previousMap);
      previousMap.dispose();
      geometries.delete(previousGeometry);
      previousGeometry.dispose();
      wake();
    } catch { fail('image-update-failed'); }
  }

  function loadImage(source) {
    return new Promise((resolve) => {
      const image = new Image();
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        image.onload = null;
        image.onerror = null;
        if (!result) image.removeAttribute('src');
        resolve(result);
      };
      const timer = window.setTimeout(() => finish(null), 30000);
      cleanups.push(() => finish(null));
      image.onload = () => finish(image.naturalWidth && image.naturalHeight ? image : null);
      image.onerror = () => finish(null);
      image.src = source;
    });
  }

  try {
    if (!section?.querySelector || !canvas?.getContext || !Array.isArray(chapters) || !chapters.length || chapters.length > 64) throw new Error('invalid-timeline-input');
    stage = section.querySelector('[data-t3d-stage]');
    overlay = section.querySelector('[data-t3d-cards]');
    if (!stage || !overlay || !stage.contains(canvas)) throw new Error('invalid-timeline-markup');
    const ids = new Set();
    for (const chapter of chapters) {
      if (!chapter || typeof chapter.id !== 'string' || !chapter.id || ids.has(chapter.id) || typeof chapter.date !== 'string' || typeof chapter.title !== 'string' || !chapter.title.trim() || chapter.title.length > 500 || chapter.date.length > 120 || !(chapter.img === null || typeof chapter.img === 'string')) throw new Error('invalid-timeline-chapter');
      ids.add(chapter.id);
      if (chapter.img !== null) {
        const source = new URL(chapter.img, document.baseURI);
        if (source.origin !== window.location.origin || !/^https?:$/u.test(source.protocol)) throw new Error('nonlocal-timeline-image');
      }
    }
    if (reduced.matches || print.matches) throw new Error(reduced.matches ? 'reduced-motion' : 'print');
    listen(reduced, 'change', motionChanged);
    listen(print, 'change', motionChanged);
    context = canvas.getContext('webgl2', {alpha: false, antialias: window.innerWidth >= 768, powerPreference: 'low-power'});
    if (!context || context.isContextLost()) throw new Error('webgl-unavailable');
    // A loader retry can reuse the same canvas/context after disposal. Restore the
    // upload flags before Three creates its internal empty 3D/array textures.
    context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, false);
    context.pixelStorei(context.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    listen(canvas, 'webglcontextlost', (event) => { event.preventDefault(); fail('context-lost'); });
    renderer = new THREE.WebGLRenderer({canvas, context, alpha: false, antialias: window.innerWidth >= 768});
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#141417');
    scene.fog = new THREE.Fog('#141417', 27, 78);
    camera = new THREE.PerspectiveCamera(55, 1, .1, 130);
    anchors = chapters.map((chapter, i) => new THREE.Vector3(Math.sin(i * 1.1) * 3.2, Math.cos(i * .75) * 1.3, -16 * i));
    const last = anchors[anchors.length - 1];
    curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .5, 16), ...anchors, new THREE.Vector3(last.x * .5, last.y * .5, last.z - 24)], false, 'catmullrom', .4);
    curve.arcLengthDivisions = ARC_SAMPLES;
    curve.updateArcLengths();
    curveLength = curve.getLength();
    const spaced = curve.getSpacedPoints(ARC_SAMPLES);
    anchorUs = nearestSampleIndices(spaced, anchors).map(index => index / ARC_SAMPLES);

    const ropeMaterial = material(new THREE.MeshStandardMaterial({color: BRAND, emissive: BRAND, emissiveIntensity: .8, roughness: .42, metalness: .12}));
    const rope = new THREE.Mesh(geometry(new THREE.TubeGeometry(curve, 800, .045, 8, false)), ropeMaterial);
    glowMaterial = material(new THREE.MeshBasicMaterial({color: BRAND, transparent: true, opacity: .085, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide}));
    const glow = new THREE.Mesh(geometry(new THREE.TubeGeometry(curve, 800, .22, 12, false)), glowMaterial);
    scene.add(rope, glow);
    scene.add(new THREE.AmbientLight('#ffffff', 1.5));
    light = new THREE.PointLight('#ffffff', 22, 42, 2);
    scene.add(light);

    const random = randomSource();
    const depth = Math.abs(last.z) + 64;
    const particles = new Float32Array(1800 * 3);
    for (let i = 0; i < particles.length; i += 3) {
      particles[i] = (random() - .5) * 35;
      particles[i + 1] = (random() - .5) * 24;
      particles[i + 2] = 20 - random() * depth;
    }
    const dustGeometry = geometry(new THREE.BufferGeometry());
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(particles, 3));
    dustMaterial = material(new THREE.PointsMaterial({color: '#dddde1', size: .035, transparent: true, opacity: .32, depthWrite: false, sizeAttenuation: true}));
    dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);

    paperMaterial = material(new THREE.MeshBasicMaterial({color: '#b9b9c2', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false}));
    paper = new THREE.InstancedMesh(geometry(new THREE.PlaneGeometry(.1, .17)), paperMaterial, 1200);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 1200; i++) {
      dummy.position.set((random() - .5) * 32, (random() - .5) * 19, 16 - random() * depth);
      dummy.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
      dummy.scale.setScalar(.45 + random());
      dummy.updateMatrix();
      paper.setMatrixAt(i, dummy.matrix);
    }
    paper.instanceMatrix.needsUpdate = true;
    paper.computeBoundingSphere();
    scene.add(paper);
    grid = new THREE.GridHelper(Math.max(100, depth), Math.min(96, Math.ceil(depth / 4)), '#888891', '#888891');
    geometry(grid.geometry);
    material(grid.material);
    grid.material.vertexColors = false;
    grid.material.transparent = true;
    grid.material.depthWrite = false;
    grid.position.set(0, -4.8, last.z / 2);
    scene.add(grid);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowContext = shadowCanvas.getContext('2d');
    if (!shadowContext) throw new Error('timeline-canvas-unavailable');
    const shadowGradient = shadowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
    shadowGradient.addColorStop(0, 'rgba(0,0,0,.75)');
    shadowGradient.addColorStop(1, 'rgba(0,0,0,0)');
    shadowContext.fillStyle = shadowGradient;
    shadowContext.fillRect(0, 0, 128, 128);
    const sharedShadow = texture(new THREE.CanvasTexture(shadowCanvas));
    shadowMaterial = material(new THREE.MeshBasicMaterial({map: sharedShadow, transparent: true, opacity: .32, depthWrite: false, toneMapped: false}));
    const shadowGeometry = geometry(new THREE.PlaneGeometry(8, 2.5));
    const ringGeometry = geometry(new THREE.TorusGeometry(.32, .025, 8, 40));
    const beadGeometry = geometry(new THREE.SphereGeometry(.105, 12, 8));
    const family = getComputedStyle(document.body).fontFamily;
    const rtl = getComputedStyle(document.body).direction === 'rtl';

    for (let i = 0; i < chapters.length; i++) {
      const source = titleCanvas(chapters[i], family, rtl);
      const {width: cardWidth, height: cardHeight} = cardDimensions(source.width / source.height, 5.8, 4.2);
      const planeGeometry = geometry(roundedGeometry(cardWidth, cardHeight));
      const imageMaterial = material(new THREE.MeshBasicMaterial({map: imageTexture(source), transparent: true, side: THREE.DoubleSide, toneMapped: false}));
      const image = new THREE.Mesh(planeGeometry, imageMaterial);
      const frameMaterial = material(new THREE.MeshBasicMaterial({color: BRAND, transparent: true, opacity: .8, side: THREE.DoubleSide, toneMapped: false}));
      const border = new THREE.Mesh(planeGeometry, frameMaterial);
      border.scale.set((cardWidth + .1) / cardWidth, (cardHeight + .1) / cardHeight, 1);
      border.position.z = -.035;
      const group = new THREE.Group();
      group.position.copy(anchors[i]);
      group.position.y += 1.9;
      group.add(border, image);
      scene.add(group);
      panels.push({image, frame: border, group});
      const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
      shadow.position.copy(anchors[i]);
      shadow.position.y -= 1.5;
      shadow.rotation.x = -Math.PI / 2;
      scene.add(shadow);
      const ring = new THREE.Mesh(ringGeometry, material(new THREE.MeshBasicMaterial({color: BRAND, transparent: true, opacity: .85, toneMapped: false})));
      ring.position.copy(anchors[i]);
      ring.position.z += .08;
      rings.push(ring);
      const bead = new THREE.Mesh(beadGeometry, material(new THREE.MeshStandardMaterial({color: BRAND, emissive: BRAND, emissiveIntensity: 1, roughness: .3})));
      bead.position.copy(ring.position);
      beads.push(bead);
      scene.add(ring, bead);
    }

    if (reduced.matches || print.matches) throw new Error(reduced.matches ? 'reduced-motion' : 'print');
    updateTheme();
    measure();
    // Native scroll can already be mid-section on reload/deep link; never fly from zero.
    q = raw;
    updateCamera(true, 0);
    if (destroyed) throw new Error(failure || 'timeline-destroyed');
    // The loader must keep its readable 2D fallback until a real draw succeeds.
    renderer.render(scene, camera);
    if (destroyed || context.isContextLost() || renderer.info.render.calls < 1) throw new Error(failure || 'initial-render-failed');
    initialized = true;
    listen(window, 'scroll', scroll, {passive: true});
    listen(window, 'resize', resize, {passive: true});
    listen(document, 'visibilitychange', () => {
      if (document.hidden) stop();
      else {
        try { measure(); q = raw; updateCamera(true, 0); wake(); }
        catch { fail('resume-failed'); }
      }
    });
    listen(systemTheme, 'change', updateTheme);
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(resize);
      observer.observe(stage);
      observer.observe(section);
      observer.observe(overlay);
      for (const card of overlay.querySelectorAll('[data-card]')) observer.observe(card);
      cleanups.push(() => observer.disconnect());
    }
    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(scroll, {threshold: 0});
      observer.observe(stage);
      cleanups.push(() => observer.disconnect());
    }
    const observer = new MutationObserver((records) => {
      let needsTheme = false;
      let needsLayout = false;
      for (const record of records) {
        if (record.attributeName === 'data-theme' || record.attributeName === 'data-theme-preference') needsTheme = true;
        else needsLayout = true;
      }
      if (needsTheme) updateTheme();
      if (needsLayout) resize();
    });
    observer.observe(root, {attributes: true, attributeFilter: ['data-theme', 'data-theme-preference', 'class', 'dir']});
    observer.observe(overlay, {attributes: true, subtree: true, attributeFilter: ['class', 'aria-hidden', 'hidden']});
    cleanups.push(() => observer.disconnect());
    // Font arrival can improve a title placeholder without delaying the first
    // draw. ready and loadingdone may both complete the same loading cycle.
    let fontTitlesCurrent = document.fonts?.status !== 'loading';
    const refreshTitles = () => {
      if (destroyed || fontTitlesCurrent || document.fonts?.status === 'loading') return;
      fontTitlesCurrent = true;
      try {
        panels.forEach((panel, index) => {
          const map = panel.image.material.map;
          if (!map.isCanvasTexture) return;
          map.image = titleCanvas(chapters[index], family, rtl);
          map.needsUpdate = true;
        });
        wake();
      } catch { fail('title-update-failed'); }
    };
    if (document.fonts) {
      if (document.fonts.status === 'loading') document.fonts.ready.then(refreshTitles, refreshTitles);
      listen(document.fonts, 'loading', () => { fontTitlesCurrent = false; });
      listen(document.fonts, 'loadingdone', refreshTitles);
    }
    chapters.forEach((chapter, index) => { if (chapter.img) upgradeImage(chapter, panels[index]); });
    wake();

    return {
      scrollTo(index) {
        if (destroyed || !Number.isInteger(index) || index < 0 || index >= chapters.length) return;
        measure();
        const top = chapterScrollTop(sectionTop, sectionHeight, stageHeight, index, chapters.length, stickyInset);
        window.scrollTo({top: Math.max(0, top), behavior: reduced.matches ? 'instant' : 'smooth'});
      },
      destroy,
      diagnostics() {
        return {
          version: THREE.REVISION,
          renderer: renderer ? 'WebGL2' : 'unavailable',
          active, raw, q,
          camera: camera ? [camera.position.x, camera.position.y, camera.position.z] : [],
          anchors: anchors.length,
          drawCalls: renderer?.info.render.calls ?? 0,
          geometries: renderer?.info.memory.geometries ?? 0,
          textures: renderer?.info.memory.textures ?? 0,
          resources: {geometries: geometries.size, materials: materials.size, textures: textures.size},
          running, theme, destroyed, failure,
          samples: ARC_SAMPLES,
          rope: {segments: rope.geometry.parameters.tubularSegments, radius: rope.geometry.parameters.radius, radialSegments: rope.geometry.parameters.radialSegments},
          glow: {segments: glow.geometry.parameters.tubularSegments, radius: glow.geometry.parameters.radius, radialSegments: glow.geometry.parameters.radialSegments},
          fov: camera?.fov ?? 0,
          dpr: renderer?.getPixelRatio() ?? 0,
          dust: dust?.geometry.drawRange.count ?? 0,
          paper: paper?.visible ? paper.count : 0,
          viewOffset: camera?.view ? [camera.view.offsetX, camera.view.offsetY] : [0, 0],
          cardScale,
        };
      },
    };
  } catch (error) {
    fail(error instanceof Error ? error.message : 'initialization-failed');
    throw error;
  }
}
