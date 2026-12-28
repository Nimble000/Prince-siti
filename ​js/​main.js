// js/main.js — главный цикл запуска SAVELY CITY (Three.js + WebView)
(function () {
  const input = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false
  };

  let scene = null;
  let camera = null;
  let renderer = null;
  let lastTime = performance.now();

  function hideLoadingScreen() {
    const loader = document.getElementById('loading-screen');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(() => {
      loader.style.display = 'none';
    }, 450);
  }

  function bindControls() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') input.forward = true;
      if (code === 'KeyS' || code === 'ArrowDown') input.backward = true;
      if (code === 'KeyA' || code === 'ArrowLeft') input.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') input.right = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') input.sprint = true;

      if (code === 'KeyE' || code === 'KeyF') {
        tryEnterExitVehicle();
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') input.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') input.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') input.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') input.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') input.sprint = false;
    });

    const mapButton = (id, key) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const setVal = (val) => (ev) => {
        ev.preventDefault();
        input[key] = val;
      };
      btn.addEventListener('pointerdown', setVal(true));
      btn.addEventListener('pointerup', setVal(false));
      btn.addEventListener('pointerleave', setVal(false));
      btn.addEventListener('pointercancel', setVal(false));
    };

    mapButton('btn-up', 'forward');
    mapButton('btn-down', 'backward');
    mapButton('btn-left', 'left');
    mapButton('btn-right', 'right');
    mapButton('btn-sprint', 'sprint');

    const enterBtn = document.getElementById('btn-enter') || document.getElementById('btn-vehicle');
    if (enterBtn) {
      enterBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        tryEnterExitVehicle();
      });
    }
  }

  function tryEnterExitVehicle() {
    if (!window.VehicleSystem || !window.CharacterSystem || !window.CharacterSystem.player)
