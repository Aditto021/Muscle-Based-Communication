const modelView = document.querySelector('#model-view');
const stageImage = document.querySelector('#stage-image');
const viewName = document.querySelector('#view-name');
const modelInstruction = document.querySelector('#model-instruction');
const viewButtons = [...document.querySelectorAll('[data-model]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');

const views = {
  sensor: { name: 'MYOKOTHA SENSOR', src: './assets/myokotha-sensor.webp', alt: 'Teal MYOKOTHA sensor with its blue status light and lowercase myokotha lettering' },
  charger: { name: 'CHARGING CRADLE', src: './assets/charging-cradle-white.webp', alt: 'White charging cradle with three gold contacts and two silver magnets' },
};

let activeView = 'sensor';
let scene;
modelView.tabIndex = -1;
modelView.setAttribute('aria-label', 'Product view');

for (const button of viewButtons) {
  button.addEventListener('click', () => {
    activeView = button.dataset.model;
    const view = views[activeView];
    viewName.textContent = view.name;
    stageImage.src = view.src;
    stageImage.alt = view.alt;
    for (const entry of viewButtons) entry.setAttribute('aria-pressed', String(entry === button));
    scene?.show(activeView);
  });
}

async function loadModel(host, instruction, getSelection) {
  try {
    const { createProductScene } = await import('./model.js');
    const productScene = createProductScene(host, motion);
    const viewLabel = host.getAttribute('aria-label');
    function setAvailable(available) {
      host.classList.toggle('is-live', available);
      host.tabIndex = available ? 0 : -1;
      host.setAttribute('aria-label', available ? viewLabel + '. Use the left and right arrow keys to rotate.' : viewLabel);
      instruction.hidden = !available;
    }
    productScene.show(getSelection());
    setAvailable(true);
    const canvas = host.querySelector('canvas');
    canvas.addEventListener('webglcontextlost', () => setAvailable(false));
    canvas.addEventListener('webglcontextrestored', () => setAvailable(true));
    return productScene;
  } catch (error) {
    console.info('3D view unavailable. Showing product photography.', error);
  }
}

const chargerView = document.querySelector('#charger-view');
const chargingDemo = document.querySelector('#charging-demo');
const chargerInstruction = document.querySelector('#charger-instruction');
const dockToggle = document.querySelector('#dock-toggle');
const dockReplay = document.querySelector('#dock-replay');
const dockStatus = document.querySelector('#dock-status');
const dockDuration = 1420;
const undockDuration = 700;
chargingDemo.style.setProperty('--dock-duration', `${dockDuration}ms`);
chargingDemo.style.setProperty('--undock-duration', `${undockDuration}ms`);
let cradleScene;
let dockAction;
let dockTimer;

function playDocking(engaged, restart = false) {
  clearTimeout(dockTimer);
  const duration = motion.matches ? 0 : engaged ? dockDuration : undockDuration;
  dockAction = { engaged, start: performance.now(), duration, restart };
  chargingDemo.dataset.chargeState = engaged ? 'docking' : 'undocking';
  dockToggle.textContent = engaged ? 'Undock the sensor' : 'Dock the sensor';
  if (document.activeElement === dockReplay) dockToggle.focus();
  dockReplay.hidden = true;
  cradleScene?.setDocked(dockAction);

  function finishDocking() {
    chargingDemo.dataset.chargeState = engaged ? 'charging' : 'open';
    dockStatus.textContent = engaged ? 'Sensor docked. Charging is shown in the demo.' : 'Sensor undocked.';
    dockReplay.hidden = !engaged;
  }

  if (duration) {
    dockStatus.textContent = engaged ? 'Aligning with the cradle…' : '';
    dockTimer = setTimeout(finishDocking, duration);
  } else {
    finishDocking();
  }
}

dockToggle.addEventListener('click', () => playDocking(!dockAction?.engaged));
dockReplay.addEventListener('click', () => playDocking(true, true));

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  if (!dockAction && !motion.matches) playDocking(true);
}, { threshold: .55 }).observe(chargerView);

const webglProbe = document.createElement('canvas').getContext('webgl2');
if (webglProbe) {
  webglProbe.getExtension('WEBGL_lose_context')?.loseContext();
  loadModel(modelView, modelInstruction, () => activeView).then((productScene) => { scene = productScene; });
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadModel(chargerView, chargerInstruction, () => 'charger').then((productScene) => {
      cradleScene = productScene;
      if (dockAction) cradleScene?.setDocked(dockAction);
    });
  }, { threshold: .16 }).observe(chargerView);
}

const waveform = document.querySelector('#waveform');
const scope = waveform.parentElement;
const context = waveform.getContext('2d');
const demoOutput = document.querySelector('#demo-output');
const simulate = document.querySelector('#simulate');
let pulseStart = null;
let frame;

function drawSignal(progress = null) {
  if (!context) return;
  const width = scope.clientWidth;
  const height = scope.clientHeight;
  const resolution = Math.min(devicePixelRatio || 1, 2);
  const bufferWidth = Math.round(width * resolution);
  const bufferHeight = Math.round(height * resolution);
  if (waveform.width !== bufferWidth || waveform.height !== bufferHeight) {
    waveform.width = bufferWidth;
    waveform.height = bufferHeight;
  }
  context.setTransform(resolution, 0, 0, resolution, 0, 0);
  context.clearRect(0, 0, width, height);
  const center = progress === null ? -.5 : .12 + progress * .64;
  context.beginPath();
  for (let x = 0; x <= width; x += 2) {
    const fraction = x / width;
    const offset = fraction - center;
    const burst = Math.exp(-Math.pow(offset / .105, 2)) * height * .32;
    const baseline = Math.sin(x * .23) * 1.25 + Math.sin(x * .065) * 1.8;
    const spike = Math.sin(x * .48) * .61 + Math.sin(x * .29) * .39;
    const y = height / 2 + baseline + burst * spike;
    if (x === 0) context.moveTo(0, y);
    else context.lineTo(x, y);
  }
  context.strokeStyle = '#5948d5';
  context.lineWidth = 2;
  context.shadowBlur = 12;
  context.shadowColor = '#879def';
  context.stroke();
}

function animateSignal(time) {
  if (pulseStart === null) pulseStart = time;
  const progress = Math.min((time - pulseStart) / 930, 1);
  drawSignal(progress * .64);
  if (progress < 1) {
    frame = requestAnimationFrame(animateSignal);
  } else {
    demoOutput.textContent = 'Example message selected: “Yes”';
  }
}

new ResizeObserver(() => drawSignal(pulseStart === null ? null : .64)).observe(scope);
simulate.addEventListener('click', () => {
  cancelAnimationFrame(frame);
  if (motion.matches) {
    pulseStart = 0;
    drawSignal(.64);
    demoOutput.textContent = 'Example message selected: “Yes”';
    return;
  }
  pulseStart = null;
  demoOutput.textContent = 'Simulated signal detected';
  frame = requestAnimationFrame(animateSignal);
});

const suitability = {
  yes: 'That meets the basic movement requirement. Check this page for pricing and ordering details when they are announced.',
  unsure: 'A speech-language therapist or rehabilitation clinician can help you assess which movement and sensor placement may be suitable before ordering.',
  no: 'MYOKOTHA is unsuitable without a repeatable voluntary contraction at the wear site. A speech-language therapist can help you explore other ways to communicate.',
};

const fitButtons = [...document.querySelectorAll('[data-fit]')];
const fitResult = document.querySelector('#fit-result');
for (const button of fitButtons) {
  button.addEventListener('click', () => {
    const answer = button.dataset.fit;
    fitResult.dataset.fit = answer;
    fitResult.textContent = suitability[answer];
    for (const entry of fitButtons) entry.setAttribute('aria-pressed', String(entry === button));
  });
}
