/* Player movement and destination actions for the 480×160 workday scene. */
(function (root) {
  class Walker {
    constructor(x = 34) {
      this.x = clamp(Number(x) || 0, 18, 463);
      this.face = 1;
      this.jumpHeight = 0;
      this.action = 'idle';
      this.progress = 0;
      this.onArrive = null;
      this._target = null;
      this._jumpElapsed = 0.84;
    }

    go(key) {
      const stops = root.STOPS;
      if (!stops || !Object.hasOwn(stops, key)) return false;
      this._target = key;
      this.progress = 0;
      if (Math.abs(stops[key] - this.x) < 0.001) this._arrive();
      else {
        this.action = 'walk';
        this.face = Math.sign(stops[key] - this.x);
      }
      return true;
    }

    interact() {
      const stops = root.STOPS;
      if (!stops) return false;
      const key = Object.keys(stops).reduce((best, candidate) =>
        Math.abs(stops[candidate] - this.x) < Math.abs(stops[best] - this.x) ? candidate : best,
      Object.keys(stops)[0]);
      return key ? this.go(key) : false;
    }

    jump() {
      if (this._jumpElapsed < 0.84) return false;
      this._jumpElapsed = 0;
      this.jumpHeight = 0;
      return true;
    }

    update(dt, dir = 0) {
      dt = Math.max(0, Number(dt) || 0);
      dir = clamp(Number(dir) || 0, -1, 1);
      this._updateJump(dt);

      if (dir !== 0) {
        this._target = null;
        this.face = Math.sign(dir);
        this.action = 'walk';
        this.progress = 0;
        this.x = clamp(this.x + dir * 86 * dt, 18, 463);
        return this;
      }

      if (this._target) {
        const targetX = root.STOPS[this._target];
        const distance = targetX - this.x;
        const step = 86 * dt;
        if (Math.abs(distance) <= step || Math.abs(distance) < 0.001) {
          this.x = targetX;
          this._arrive();
        } else {
          this.face = Math.sign(distance);
          this.x += this.face * step;
          this.action = 'walk';
        }
      } else if (this.action === 'walk') {
        this.action = 'idle';
      } else if (this.action !== 'idle') {
        this.progress = Math.min(1, this.progress + dt / 1.2);
      }
      return this;
    }

    _arrive() {
      const key = this._target;
      this._target = null;
      this.action = key;
      this.progress = 0;
      if (typeof this.onArrive === 'function') this.onArrive(key);
    }

    _updateJump(dt) {
      if (this._jumpElapsed >= 0.84) return;
      this._jumpElapsed = Math.min(0.84, this._jumpElapsed + dt);
      const u = this._jumpElapsed / 0.84;
      this.jumpHeight = Math.round(4 * u * (1 - u) * 28);
    }
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  root.Walker = Walker;
})(globalThis);
