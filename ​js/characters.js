// js/characters.js — базовый модуль персонажей для SAVELY CITY (Three.js)
(function (global) {
  const CharacterSystem = {
    player: null,
    npcs: [],

    createCharacterMesh(options = {}) {
      const {
        color = 0xfbbf24,
        height = 1.8,
        radius = 0.35
      } = options;

      if (typeof THREE === 'undefined') {
        return { color, height, radius, position: { x: 0, y: 0, z: 0 } };
      }

      const group = new THREE.Group();

      const bodyGeo = new THREE.CapsuleGeometry(radius, Math.max(0.4, height - radius * 2), 4, 8);
      const bodyMat = new THREE.MeshStandardMaterial({ color });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = height / 2;
      body.castShadow = true;
      group.add(body);

      const headGeo = new THREE.SphereGeometry(radius * 0.72, 10, 10);
      const headMat = new THREE.MeshStandardMaterial({ color: 0xfde68a });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.y = height + radius * 0.45;
      group.add(head);

      return group;
    },

    init(scene, spawn = { x: 0, y: 0, z: 0 }) {
      this.npcs = [];
      this.player = this.createCharacterMesh({ color: 0x38bdf8 });

      if (this.player && this.player.position) {
        this.player.position.set(spawn.x, spawn.y, spawn.z);
      }
      if (scene && typeof scene.add === 'function' && this.player) {
        scene.add(this.player);
      }

      return this.player;
    },

    update(dt = 0.016, input = {}) {
      if (!this.player || !this.player.position) return;

      const speed = (input.sprint ? 12 : 6) * dt;
      const moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const moveZ = (input.backward ? 1 : 0) - (input.forward ? 1 : 0);

      if (moveX !== 0 || moveZ !== 0) {
        const len = Math.hypot(moveX, moveZ);
        this.player.position.x += (moveX / len) * speed;
        this.player.position.z += (moveZ / len) * speed;
        if (typeof this.player.rotation === 'object') {
          this.player.rotation.y = Math.atan2(moveX, moveZ);
        }
      }
    }
  };

  global.CharacterSystem = CharacterSystem;
})(window);

