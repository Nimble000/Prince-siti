// js/city.js — базовый модуль города для SAVELY CITY (Three.js)
(function (global) {
  const CitySystem = {
    group: null,
    buildings: [],
    bounds: 180,

    init(scene, options = {}) {
      const size = options.size || 400;
      const blockSize = options.blockSize || 48;
      const roadWidth = options.roadWidth || 14;
      this.bounds = size / 2 - 20;
      this.buildings = [];

      if (typeof THREE === 'undefined') {
        this.group = { size, blockSize, roadWidth };
        return this.group;
      }

      const cityGroup = new THREE.Group();
      cityGroup.name = 'SavelyCity';

      // Небо и лёгкая дымка
      if (scene) {
        scene.background = new THREE.Color(0x0f172a);
        scene.fog = new THREE.FogExp2(0x0f172a, 0.0032);
      }

      // Свет
      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.9);
      cityGroup.add(hemiLight);

      const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.1);
      dirLight.position.set(80, 140, 60);
      dirLight.castShadow = true;
      cityGroup.add(dirLight);

      // Асфальт / земля
      const groundGeo = new THREE.PlaneGeometry(size, size);
      const groundMat = new THREE.MeshStandardMaterial({
        color: 0x1f2937,
        roughness: 0.9
      });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      cityGroup.add(ground);

      // Разметка дорог
      const lineMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      for
