import * as THREE from './assets/three.module.js';

function roundedRect(width, height, radius, shape = new THREE.Shape()) {
  const x = width / 2;
  const y = height / 2;
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius);
  shape.quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y);
  shape.quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius);
  shape.quadraticCurveTo(-x, -y, -x + radius, -y);
  return shape;
}

function extrude(shape, depth, bevel, material) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 18,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel * .83,
    bevelSize: bevel,
    bevelSegments: 6,
  });
  return new THREE.Mesh(geometry, material);
}

function shell(width, height, radius, depth, bevel, material, z) {
  const mesh = extrude(roundedRect(width, height, radius), depth, bevel, material);
  mesh.position.z = z;
  return mesh;
}

function finish(color, roughness = .38, metalness = .16) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: .4, clearcoatRoughness: .32 });
}

function faceMarking() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 660;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#f0f5fb';
  context.font = '700 107px sans-serif';
  context.textAlign = 'center';
  context.fillText('myokotha', 620, 518);
  context.beginPath();
  context.arc(326, 320, 45, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#0b2430';
  context.font = '700 63px sans-serif';
  context.textBaseline = 'middle';
  context.fillText('4', 326, 326);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.87, 1.85), material);
  mesh.position.z = .335;
  return mesh;
}

function ledGlow() {
  const source = document.createElement('canvas');
  source.width = source.height = 128;
  const context = source.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 1, 64, 64, 60);
  gradient.addColorStop(0, '#58b4ffbb');
  gradient.addColorStop(.25, '#297aff85');
  gradient.addColorStop(1, '#1355ff00');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.77, .56), new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  glow.position.set(-.78, .022, .354);
  return glow;
}

function makeSensor() {
  const group = new THREE.Group();
  const bottom = shell(2.92, 1.83, .34, .31, .115, finish('#102d38'), -.29);
  const face = shell(2.89, 1.81, .34, .21, .12, finish('#164052', .31, .25), .021);
  const tab = shell(.56, .73, .15, .075, .035, finish('#1692ab', .55, .05), -.25);
  tab.position.x = 1.61;
  const light = shell(.205, .049, .024, .008, .013, new THREE.MeshBasicMaterial({ color: '#9feaff', toneMapped: false }), .335);
  light.position.set(-.78, .022, .335);
  const glow = ledGlow();
  group.add(tab, bottom, face, light, glow);
  const marking = faceMarking();
  if (marking) group.add(marking);
  return { group, glow };
}

function disk(radius, depth, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 42), material);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}

function makeCharger() {
  const group = new THREE.Group();
  const housing = finish('#f6f5ee', .58, 0);
  housing.clearcoat = .14;
  const outline = roundedRect(3.12, 2.08, .43);
  outline.holes.push(roundedRect(2.88, 1.81, .35, new THREE.Path()));
  const rim = extrude(outline, .24, .05, housing);
  rim.position.z = -.10;
  const base = shell(3.05, 2.01, .41, .43, .084, housing, -.54);
  const bed = shell(2.89, 1.82, .35, .064, .023, finish('#ebeae4', .68, 0), -.116);
  group.add(base, bed, rim);
  const recess = finish('#cbc9c2', .65, 0);
  const gold = finish('#f1bc59', .23, .58);
  gold.emissive.set('#fac05f');
  gold.emissiveIntensity = 0;
  for (const x of [-.79, 0, .79]) {
    group.add(disk(.159, .011, recess, x, 0, -.027));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(.054, 24, 16), gold);
    pin.scale.z = .62;
    pin.position.set(x, 0, .012);
    group.add(pin);
  }
  const steel = finish('#c6c9ca', .28, .55);
  steel.emissive.set('#6acfff');
  steel.emissiveIntensity = 0;
  group.add(disk(.189, .035, steel, -.18, .53, -.025), disk(.189, .035, steel, -.18, -.53, -.025));
  return { group, contacts: gold, magnets: steel };
}

function addLight(scene, color, intensity, x, y, z) {
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.set(x, y, z);
  scene.add(light);
  return light;
}

export function createProductScene(host, motion) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 30);
  camera.position.z = 9;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);

  const ambient = new THREE.HemisphereLight('#dadded', '#34304f', 2.05);
  scene.add(ambient);
  const keyLight = addLight(scene, '#ddedff', 3.0, -3, 5, 6);
  const chargerFill = addLight(scene, '#f7f7f1', 1.9, 2, -5, 1.4);
  const accentLights = [
    addLight(scene, '#b499ff', 4.2, 2, -1.5, -2.5),
    addLight(scene, '#71d6ef', 1.8, 4, 0, 3),
    addLight(scene, '#eee0ff', 2.25, -5, 2, -2),
  ];

  const { group: sensor, glow } = makeSensor();
  const { group: charger, contacts, magnets } = makeCharger();
  const product = new THREE.Group();
  product.add(sensor, charger);
  scene.add(product);

  let selected = 'sensor';
  let angleX = -.19;
  let angleY = -.42;
  let angleZ = .39;
  let drag = null;
  let visible = true;
  let interacted = false;
  let started = performance.now();
  let lastRendered = started;
  let animationFrame = 0;
  let dockProgress = 0;
  let dockFrom = 0;
  let dockTarget = 0;
  let dockStarted = 0;
  let dockDuration = 0;

  function render(time) {
    animationFrame = 0;
    const delta = THREE.MathUtils.clamp((time - lastRendered) / 1000, 0, .05);
    lastRendered = time;
    const elapsed = (time - started) / 1000;
    const animated = !motion.matches && !interacted;
    const settle = animated ? Math.max(0, Math.min(1, (4.5 - elapsed) / 1.35)) : 0;
    const intro = animated && selected === 'sensor' ? Math.max(0, 1 - elapsed / 1.8) ** 2 : 0;
    keyLight.position.x = -3 - 4.4 * intro;
    let progress = 0;
    if (animated) {
      const bounds = host.getBoundingClientRect();
      progress = THREE.MathUtils.clamp((innerHeight * .50 - bounds.top - bounds.height * .50) / innerHeight, -.74, .74);
    }
    let chargingAnimation = false;
    if (selected === 'charger') {
      const travel = motion.matches || !dockDuration ? 1 : THREE.MathUtils.clamp((time - dockStarted) / dockDuration, 0, 1);
      const alignment = Math.min(travel / .76, 1);
      const pull = Math.max((travel - .76) / .24, 0);
      const easing = dockTarget
        ? .64 * alignment * alignment * (3 - 2 * alignment) + .36 * (1 - (1 - pull) ** 3)
        : 1 - (1 - travel) ** 2;
      dockProgress = THREE.MathUtils.lerp(dockFrom, dockTarget, easing);
      const offset = 1 - dockProgress;
      const glintProgress = THREE.MathUtils.clamp((travel - .13) / .68, 0, 1);
      const glint = dockTarget && !motion.matches ? Math.sin(glintProgress * Math.PI) ** 2 : 0;
      magnets.emissiveIntensity = glint * .64;
      contacts.emissiveIntensity = glint * .46;
      sensor.visible = dockTarget === 1 || dockProgress > .035;
      sensor.scale.setScalar(.88);
      sensor.position.set(.65 * offset, 1.22 * offset * offset, .385 + 1.14 * offset);
      sensor.rotation.set(-.33 * offset, .34 * offset, -.24 * offset);

      const sinceDock = time - dockStarted - dockDuration;
      const pulsing = !motion.matches && dockTarget === 1 && sinceDock >= 0 && sinceDock < 2400;
      const pulse = pulsing ? Math.sin(Math.PI * (sinceDock % 800) / 800) ** 2 : 0;
      glow.material.opacity = .8 + .2 * pulse;
      glow.scale.setScalar(1 + .62 * pulse);
      chargingAnimation = (dockFrom !== dockTarget && travel < 1) || pulsing;
    }
    let rotating = false;
    if (interacted && !motion.matches) {
      product.rotation.x = THREE.MathUtils.damp(product.rotation.x, angleX, 24, delta);
      product.rotation.y = THREE.MathUtils.damp(product.rotation.y, angleY, 24, delta);
      product.position.y = THREE.MathUtils.damp(product.position.y, .09, 24, delta);
      rotating = Math.abs(product.rotation.x - angleX) + Math.abs(product.rotation.y - angleY) + Math.abs(product.position.y - .09) > .0005;
      if (!rotating) {
        product.rotation.set(angleX, angleY, angleZ);
        product.position.y = .09;
      }
    } else {
      product.position.y = .09 - .27 * intro + Math.sin(elapsed * 1.61) * .13 * settle;
      product.rotation.set(
        angleX + progress * .24 + .19 * intro + Math.sin(elapsed * .91) * .11 * settle,
        angleY + progress * .85 - .69 * intro + Math.sin(elapsed * 1.22) * .24 * settle,
        angleZ + progress * .19 + .15 * intro,
      );
    }
    renderer.render(scene, camera);
    if ((settle || rotating || chargingAnimation) && visible && !document.hidden) animationFrame = requestAnimationFrame(render);
  }

  function schedule() {
    if (!animationFrame && visible && !document.hidden) animationFrame = requestAnimationFrame(render);
  }

  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const aspect = width / height;
    const halfHeight = Math.max(2.16, 2.12 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.bottom = -halfHeight;
    camera.top = halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    schedule();
  }

  function show(name) {
    selected = name;
    const showingCharger = name === 'charger';
    interacted = false;
    sensor.visible = name === 'sensor';
    sensor.scale.setScalar(1);
    sensor.position.set(0, 0, 0);
    sensor.rotation.set(0, 0, 0);
    glow.material.opacity = 1;
    glow.scale.setScalar(1);
    charger.visible = showingCharger;
    ambient.color.set(showingCharger ? '#f8f7f3' : '#dadded');
    ambient.groundColor.set(showingCharger ? '#62615f' : '#34304f');
    ambient.intensity = showingCharger ? 1.55 : 2.05;
    keyLight.color.set(showingCharger ? '#fffdf5' : '#ddedff');
    keyLight.intensity = showingCharger ? 2.5 : 3.0;
    chargerFill.visible = showingCharger;
    for (const light of accentLights) light.visible = !showingCharger;
    angleX = showingCharger ? -.48 : -.19;
    angleY = showingCharger ? -.31 : -.42;
    angleZ = showingCharger ? .31 : .39;
    started = performance.now();
    schedule();
  }

  function setDocked({ engaged, start, duration, restart }) {
    dockFrom = restart ? 0 : dockProgress;
    dockTarget = engaged ? 1 : 0;
    dockStarted = start;
    dockDuration = duration;
    schedule();
  }

  function startRotation() {
    if (interacted) return;
    interacted = true;
    angleX = product.rotation.x;
    angleY = product.rotation.y;
    angleZ = product.rotation.z;
  }

  host.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || !host.classList.contains('is-live')) return;
    startRotation();
    drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
    host.setPointerCapture(event.pointerId);
    host.classList.add('is-dragging');
    schedule();
  });
  host.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    angleY += (event.clientX - drag.x) * .0105;
    angleX = THREE.MathUtils.clamp(angleX + (event.clientY - drag.y) * .009, -1.25, 1.25);
    drag.x = event.clientX;
    drag.y = event.clientY;
    schedule();
  });
  host.addEventListener('lostpointercapture', () => {
    drag = null;
    host.classList.remove('is-dragging');
  });
  host.addEventListener('keydown', (event) => {
    if (event.key === 'Home') {
      show(selected);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      startRotation();
      angleY += event.key === 'ArrowLeft' ? -.21 : .21;
      schedule();
    } else {
      return;
    }
    event.preventDefault();
  });

  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(host);
  motion.addEventListener('change', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  renderer.domElement.addEventListener('webglcontextrestored', schedule);
  resize();
  return { show, setDocked };
}
