// js/vehicles.js — базовый модуль транспорта для SAVELY CITY (Three.js)
(function (global) {
  const VehicleSystem = {
    vehicles: [],
    activeVehicle: null,

    createVehicleMesh(options = {}) {
      const {
        color = 0xef4444,
        width = 2.1,
        height = 1.25,
        length = 4.3
      } = options;

      if (typeof THREE === 'undefined') {
        return {
          color,
          width,
          height,
          length,
          position: { x: 0, y: 0, z: 0 },
          rotation: { y: 0 }
        };
      }

      const group = new THREE.Group();

      // Кузов
      const bodyGeo = new THREE.BoxGeometry(width, height * 0.65, length);
      const bodyMat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.35,
        metalness: 0.4
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = height * 0.55;
      body.castShadow = true;
      group.add(body);

      // Кабина / крыша
      const cabinGeo = new THREE.BoxGeometry(width * 0.82, height * 0.45, length * 0.48);
      const cabinMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.2,
        metalness: 0.7
      });
      const cabin = new THREE.Mesh(cabinGeo, cabinMat);
      cabin.position.set(0, height * 1.05, -length * 0.06);
      cabin.castShadow = true;
      group.add(cabin);

      // Колёса
      const wheelRadius = 0.42;
      const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.32, 12);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });

      const offsets = [
        [-width * 0.52, wheelRadius, length * 0.32],
        [width * 0.52, wheelRadius, length * 0.32],
        [-width * 0.52, wheelRadius, -length * 0.32],
        [width * 0.52, wheelRadius, -length * 0.32]
      ];

      offsets.forEach(([x, y, z]) => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.position.set(x, y, z);
        wheel.castShadow = true;
        group.add(wheel);
      });

      return group;
    },

    init(scene, spawns = []) {
      this.vehicles = [];
      this.activeVehicle = null;

      const defaultSpawns = spawns.length
        ? spawns
        : [
            { x: 14, y: 0, z: 14, color: 0xef4444 },
            { x: -18, y: 0, z: 16, color: 0xf59e0b },
            { x: 22, y: 0, z: -20, color: 0x10b981 },
            { x: -24, y: 0, z: -18, color: 0x8b5cf6 }
          ];

      defaultSpawns.forEach((sp, index) => {
        const mesh = this.createVehicleMesh({ color: sp.color || 0xef4444 });
        if (mesh.position) {
          mesh.position.set(sp.x || 0, sp.y || 0, sp.z || 0);
        }
        if (scene && typeof scene.add === 'function') {
          scene.add(mesh);
        }
        this.vehicles.push({
          id: index + 1,
          mesh,
          speed: 0,
          maxSpeed: sp.maxSpeed || 28
        });
      });

      return this.vehicles;
    },

    toggleEnterExit(playerPos, radius = 6) {
      if (this.activeVehicle) {
        const exited = this.activeVehicle;
        this.activeVehicle = null;
        return { entered: false, vehicle: exited };
      }

      if (!playerPos) return { entered: false, vehicle: null };

      let nearest = null;
      let bestDist = radius;

      for (const v of this.vehicles) {
        const pos = v.mesh && v.mesh.position;
        if (!pos) continue;
        const dist = Math.hypot(pos.x - playerPos.x, pos.z - playerPos.z);
        if (dist <= bestDist) {
          bestDist = dist;
          nearest = v;
        }
      }

      if (nearest) {
        this.activeVehicle = nearest;
        return { entered: true, vehicle: nearest };
      }

      return { entered: false, vehicle: null };
    },

    update(dt = 0.016, input = {}) {
      const v = this.activeVehicle;
      if (!v || !v.mesh || !v.mesh.position) return;

      const accel = 26;
      const brake = 32;
      const friction = 8;

      if (input.forward) {
        v.speed = Math.min(v.maxSpeed, v.speed + accel * dt);
      } else if (input.backward) {
        v.speed = Math.max(-v.maxSpeed * 0.45, v.speed - brake * dt);
      } else {
        if (Math.abs(v.speed) <= friction * dt) v.speed = 0;
        else v.speed -= Math.sign(v.speed) * friction * dt;
      }

      const steerDir = (input.left ? 1 : 0) - (input.right ? 1 : 0);
      if (steerDir !== 0 && Math.abs(v.speed) > 0.4) {
        const turnFactor = Math.min(1, Math.abs(v.speed) / 8);
        v.mesh.rotation.y += steerDir * 2.1 * turnFactor * dt;
      }

      const yaw = v.mesh.rotation.y || 0;
      v.mesh.position.x += Math.sin(yaw) * v.speed * dt;
      v.mesh.position.z += Math.cos(yaw) * v.speed * dt;
    }
  };

  global.VehicleSystem = VehicleSystem;
})(window);
