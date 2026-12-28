// js/minimap.js — базовый модуль мини-карты для SAVELY CITY
(function (global) {
  const MinimapSystem = {
    canvas: null,
    ctx: null,
    scale: 0.45,

    init(canvasId = 'minimap-canvas') {
      if (typeof document === 'undefined') return null;

      this.canvas =
        document.getElementById(canvasId) ||
        document.querySelector('#minimap canvas') ||
        null;

      if (this.canvas && typeof this.canvas.getContext === 'function') {
        this.ctx = this.canvas.getContext('2d');
      }
      return this.canvas;
    },

    render(state = {}) {
      if (!this.canvas || !this.ctx) return;

      const ctx = this.ctx;
      const w = this.canvas.width || 160;
      const h = this.canvas.height || 160;
      const cx = w / 2;
      const cy = h / 2;

      const player = state.player || (global.CharacterSystem && global.CharacterSystem.player);
      const px = player && player.position ? player.position.x || 0 : 0;
      const pz = player && player.position ? player.position.z || 0 : 0;
      const yaw = player && player.rotation ? player.rotation.y || 0 : 0;

      // Фон мини-карты
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(0, 0, w, h);

      // Сетка кварталов
      const city = state.city || global.CitySystem;
      const buildings = (city && city.buildings) || [];

      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        const mx = cx + (b.x - px) * this.scale;
        const my = cy + (b.z - pz) * this.scale;
        const mw = Math.max(2, (b.halfW * 2) * this.scale);
        const mh = Math.max(2, (b.halfD * 2) * this.scale);

        if (mx + mw < 0 || mx - mw > w || my + mh < 0 || my - mh > h) continue;
        ctx.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
      }

      // Машины
      const vehicleSys = state.vehicles || global.VehicleSystem;
      const list = (vehicleSys && vehicleSys.vehicles) || [];
      for (let i = 0; i < list.length; i++) {
        const v = list[i];
        if (!v || !v.mesh || !v.mesh.position) continue;
        const vx = cx + (v.mesh.position.x - px) * this.scale;
        const vz = cy + (v.mesh.position.z - pz) * this.scale;

        ctx.fillStyle = v === (vehicleSys && vehicleSys.activeVehicle) ? '#fbbf24' : '#ef4444';
        ctx.beginPath();
        ctx.arc(vx, vz, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Игрок и направление взгляда
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-yaw);

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 6);
      ctx.lineTo(0, 3);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Рамка
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    }
  };

  global.MinimapSystem = MinimapSystem;
})(window);
