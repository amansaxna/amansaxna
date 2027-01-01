/* Deterministic, dependency-free game state. Coordinates use a 480×160 scene. */
(function (root) {
  class Game {
    constructor({film=false,random=Math.random}={}) { this.film=film; this.random=random; this.replay(); }

    get maxEnemy(){return this.act===3?1:this.film?3:this.act===1?12:24;}
    get boxingWarning(){return this.assist ? 2 : 1;}
    get boxingRush(){return this.cue==='rush' && this.act===1;}
    get boxingInterval(){return (this.armored?.5:1.1)+this.boxingWarning;}
    get charging(){return this.boxingRush&&this.boxClock<=.55;}
    get mustJump(){return this.armored||this.counterLost;}
    get canCounter(){return this.charging&&!this.mustJump;}
    get rushHint(){
      if(this.counterLost)return this.charging?'JUMP NOW · dodge the charge!':'Punch blocked! Wait for JUMP NOW.';
      if(this.armored)return this.charging?'JUMP NOW · armor blocks punches!':'Armored charge · wait for JUMP';
      return this.canCounter?'COUNTER · punch now or jump!':'Incoming! Wait for COUNTER';
    }
    get airborne(){return this.jumpTime>0;}
    get poseTime(){
      return this.elapsed*(this.film?1:this.action==='punch'?.68/.48:.68/.44);
    }
    get height(){
      const u=this.jumpTime/.84;
      return Math.round(4*u*(1-u)*39);
    }
    jump(){
      if(this.paused||this.airborne||!['ready','fight'].includes(this.phase))return false;
      this.jumpTime=.84;
      return true;
    }

    _resetCombo(){
      this.boxClock=0; this.counterLost=false; this.cue='';
      this.combo=0;
      this.shield=false;
      this.chain=0;
      this.jumpTime=0;
      this.lastHit=-Infinity;
    }

    _hit(action){
      this.hits++;
      this.combo=this.t-this.lastHit<=(this.act===1?1.4:6)?this.combo+1:1;
      this.lastHit=this.t;
      this.action=action;
      this.elapsed=0;
      const bonus=!this.film&&this.combo%3===0;
      if(bonus&&this.act===2)this.shield=true;
      this.enemy=Math.max(0,this.enemy-(bonus?2:1));
      this.message=bonus?'Double hit!'+(this.shield?' Shield ready.':''):
        this.act===1?'Keep punching for a combo!':this.chain===1&&!this.film?'Hit again for a double slash!':'Sword hit!';
      if(!this.enemy){
        this.phase='reward';this.cue='';this.age=0;
        this.message=this.act===1?'Next level · Software Engineering Skill':'AI swarm earned';
      }
      return true;
    }

    replay() {
      this.act = 1;
      this.armored=false;
      this.phase = 'ready';
      this.hp = 3;
      this.enemy = this.maxEnemy;
      this._resetCombo();
      this.x = 105;
      this.moving = 0;
      this.t = 0;
      this.roundTime = 0;
      this.low = false;
      this.lockedBoss = null;
      this.intercept = 0;
      this.age = 0;
      this.cue = '';
      this.action = '';
      this.elapsed = 0;
      this.target = null;
      this.paused = false;
      this.assist = false;
      this.message = 'Click Aman to fight';
      this.hits = 0;
      this.cycleHit = false;
      this.earlyWarning = false;
      this.cycle = 0;
      this.swarmLaunched = false;
      return this;
    }

    update(dtSeconds, direction = 0) {
      const dt = Math.max(0, Number(dtSeconds) || 0);
      const dir = Math.max(-1, Math.min(1, Number(direction) || 0));
      if (this.paused) return this;
      this.t += dt;
      if (this.phase!=='dead') this.roundTime += dt;
      if (this.phase === 'dead' || this.phase === 'won') {
        this.age += dt;
        this.moving = 0;
        return this;
      }
      this.moving = this.phase==='ready'||this.phase==='fight' ? dir : 0;
      this.x = Math.max(40, Math.min(270, this.x + this.moving * 140 * dt));
      this.elapsed += dt;
      // Boxing returns to ready between punches. Keep the bug's clock independent.
      if(this.act===1&&!this.film&&this.hits&&this.phase!=='reward'){
        this._advanceBoxing(dt);
        if(this.phase==='dead')return this;
      } else if(this.act!==2||this.phase!=='fight')this.jumpTime=Math.max(0,this.jumpTime-dt);

      if (this.act === 1 && this.phase === 'fight') {
        this.age += dt;
        if (this.age >= (this.film?.68:.48)) {
          this.phase = 'ready'; this.age = 0; this.action = ''; this.elapsed = 0;
        }
      } else if (this.phase === 'reward') {
        this.age += dt;
        if (this.age >= 2.7) this._enterNextAct();
      } else if (this.act === 2 && this.phase === 'fight') {
        this._advanceSwordFight(dt);
      } else if (this.act === 3 && this.phase === 'swarm') {
        this.age += dt;
        if (this.age >= 1.5) this.enemy = 0;
        if (this.age >= 1.6) {
          this.phase = 'won'; this.cue = ''; this.action = 'dance'; this.enemy=0;
          this.message = 'City restored'; this.age = 0;
        }
      }
      return this;
    }

    attack() {
      if (this.paused || this.phase === 'dead' || this.phase === 'won') return false;
      if (this.act === 1) {
        if (this.phase !== 'ready') return false;
        // Leave time for the impact to read before a fresh punch can cancel it.
        if(this.action==='hurt'&&this.elapsed<.35)return false;
        // The bug guards during wind-up. Mashing through it forfeits this counter.
        if(this.boxingRush&&!this.canCounter){
          if(!this.armored)this.counterLost=true;
          this.message=this.rushHint;
          return false;
        }
        this.phase = 'fight'; this.age = 0;
        if(!this.hits&&!this.film)this.armored=this.random()<1/3;
        const counter=this.canCounter;
        this.intercept=counter?this.positions().charge:0;
        if(!this.hits||counter){
          this.boxClock=this.boxingInterval; this.cue='';
        }
        this._hit('punch');
        if(this.phase!=='reward'){
          if(counter)this.message='Counter! Charge stopped.';
          else if(this.boxingRush)this.message=this.rushHint;
          else if(this.armored)this.message='Armored bug! Jump on JUMP NOW.';
        }
        return true;
      }
      if (this.act === 3) {
        const {bx,by}=this.positions();
        return this.aim(bx,by);
      }
      if (this.act !== 2) return false;
      if (this.phase === 'ready') {
        this.phase = 'fight'; this.cue = 'wait'; this.age = 0;
        this.cycle = 0; this.cycleHit = false; this.earlyWarning = false;
        this.message = 'Telegraph · wait for STRIKE';
        return true;
      }
      if (this.phase !== 'fight') return false;
      if (this.cue === 'strike' && (!this.cycleHit||(!this.film&&this.chain<2&&this.elapsed>=.44))) {
        this.intercept = this.positions().charge;
        this.cycleHit = true; this.chain++;
        return this._hit('slash');
      }
      if (this.cue === 'wait' && !this.earlyWarning) {
        this.earlyWarning = true;
        this.message = 'Wait for STRIKE';
      }
      return false;
    }

    // Single source of truth for the art, moving hit regions and swarm aim.
    positions(low=this.low) {
      const ease=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
      const t=low?0:this.roundTime;
      const act=this.act, x=this.x;
      if (act===3) {
        const boss=this.lockedBoss || {
          bx:Math.round(355+23*Math.sin(t*1.55)),
          by:Math.round(85-8*(1-Math.cos(t*2.6))/2)
        };
        // Keep movement precise, but the sprite atlas needs whole pixel coordinates.
        return {x:Math.round(x),...boss,step:0,hit:0,charge:0};
      }
      const attacking=this.action==='punch'||this.action==='slash';
      const a=attacking&&!low?this.poseTime:10;
      const step=ease((a-.08)/.22)*(1-ease((a-.4)/.28));
      const hit=ease((a-.31)/.11)*(1-ease((a-.43)/.25));
      const damage=['hurt','dead','dodge','block'].includes(this.action);
      const charge=damage&&!low?1-ease((this.elapsed-.09)/.31):0;
      const duel=act===2&&this.phase==='fight';
      const run=this.boxingRush&&!low?ease(1-this.boxClock/.55):duel&&this.cue==='strike'&&!this.cycleHit&&!low?
        ease((this.age-(this.assist?4:1.3)+.48)/.48):0;
      const intercept=attacking&&!low?this.intercept*(1-ease(a/.3)):0;
      const approach=Math.max(charge,run,intercept);
      const patrol=act===1?133+39*Math.cos(t*2.5):149+32*Math.cos(t*1.9);
      const gap=Math.min(415-x,patrol);
      const reach=act===1?40:62;
      const dash=(gap-reach)*.52;
      const heroX=x+dash*step-8*charge;
      const bugX=x+gap+(dash+reach-gap)*step+hit*19+(34-gap)*approach*(1-step);
      const hop=act===1?Math.max(0,Math.sin(t*5))*13:Math.abs(Math.sin(t*4))*5;
      const by=139-(act===1?18:27)-hop*(1-step)*(1-approach)-hit*9;
      return {x:Math.round(heroX),bx:Math.round(bugX),by:Math.round(by),step,hit,charge:approach};
    }

    aim(x, y) {
      if (this.paused || this.act !== 3 || this.phase !== 'ready') return false;
      const px = Number(x), py = Number(y);
      if (!Number.isFinite(px) || !Number.isFinite(py)) return false;
      this.target = { x: px, y: py };
      // Scene bounds follow the visible 2× bug. Expanded bounds support touch.
      const {bx,by}=this.positions();
      if (Math.abs(px-bx)>59 || Math.abs(py-by)>55) {
        this.message = 'Aim at the bug'; this.action = 'miss'; this.elapsed = 0;
        return false;
      }
      this.phase = 'swarm'; this.age = 0; this.action = 'swarm'; this.elapsed = 0;
      this.lockedBoss={bx,by};
      this.swarmLaunched = true;
      this.message = 'AI swarm converging';
      return true;
    }

    restart() {
      if (this.phase !== 'dead') return false;
      this._resetCombo();
      this.armored=false;
      this.hp = 3; this.enemy = this.maxEnemy; this.phase = 'ready'; this.age = 0;
      this.cue = ''; this.action = ''; this.elapsed = 0; this.hits = 0;
      this.cycleHit = false; this.earlyWarning = false; this.cycle = 0;
      this.target = null; this.moving = 0; this.paused = false;
      this.x=105; this.roundTime=0; this.intercept=0;
      this.message = this.act===1?'Restart Act 1 · punch to begin':'Restart Act 2 · sword retained';
      return true;
    }

    pause() {
      if (this.phase === 'dead') return this.paused;
      if (!this.paused) this.beforePause = this.message;
      this.paused = !this.paused; this.moving = 0;
      this.message = this.paused ? 'Paused' : this.beforePause;
      return this.paused;
    }

    _enterNextAct() {
      this._resetCombo();
      this.roundTime=0; this.armored=false;
      this.age = 0; this.action = ''; this.elapsed = 0;
      if (this.act === 1) {
        this.act = 2; this.phase = 'ready'; this.hp = 3; this.enemy = this.maxEnemy; this.hits = 0;
        this.message = 'Act 2 · sword ready · click Aman to fight';
      } else if (this.act === 2) {
        this.act = 3; this.phase = 'ready'; this.enemy = 1; this.hits = 0; this.cycleHit=false;
        this.message = 'Act 3 · AI swarm ready';
      }
    }

    _advanceBoxing(dt) {
      while(dt>0){
        const step=Math.min(dt,this.boxClock);
        this.jumpTime=Math.max(0,this.jumpTime-step);
        this.boxClock-=step; dt-=step;
        if(this.boxClock>1e-9){
          if(this.boxClock<=this.boxingWarning){
            this.cue='rush';
            this.message=this.rushHint;
          }
          break;
        }
        this.phase='ready'; this.age=0; this.elapsed=dt;
        this.cue=''; this.counterLost=false; this.boxClock=this.boxingInterval;
        if(this.height>=12){
          this.action='dodge'; this.message='Dodged! Punch back.';
        }else{
          this.hp--; this.combo=0; this.action='hurt';
          this.message=`Bug hit! ${this.hp} health remaining`;
          if(!this.hp){
            this.phase='dead'; this.action='dead'; this.jumpTime=0;
            this.elapsed=0; this.moving=0; this.message='Down at Act 1';
            return;
          }
        }
      }
    }

    _advanceSwordFight(dt) {
      let remaining = dt;
      let guard = 0;
      while (remaining > 0 && this.phase === 'fight' && guard++ < 20) {
        const duration = this.cue === 'wait' ? 0.8 : this.cue === 'strike' ? (this.assist ? 4 : 1.3) : 0.4;
        const step = Math.min(remaining, Math.max(0, duration - this.age));
        this.jumpTime=Math.max(0,this.jumpTime-step);
        this.age += step; remaining -= step;
        if (this.age + 1e-9 < duration) break;
        this.age = 0;
        if (this.cue === 'wait') {
          this.cue = 'strike'; this.cycleHit = false; this.earlyWarning = false; this.chain=0;
          this.message = 'STRIKE';
        } else if (this.cue === 'strike') {
          if (!this.cycleHit && (this.height>=12||this.shield)) {
            const dodged=this.height>=12;
            if(!dodged)this.shield=false;
            this.action=dodged?'dodge':'block';this.elapsed=0;
            this.message= dodged?'Jump dodge!':'Shield blocked the charge!';
          } else if (!this.cycleHit) {
            this.combo=0;
            this.hp -= 1; this.action = 'hurt'; this.elapsed = 0; this.cycle += 1;
            this.message = `Miss · ${this.hp} health remaining`;
            if (this.hp <= 0) {
              this.hp = 0; this.phase = 'dead'; this.cue = '';this.jumpTime=0;
              this.action = 'dead'; this.age = 0; this.message = 'Down at Act 2';
              break;
            }
          }
          this.cue = 'recover';
        } else {
          this.cue = 'wait'; this.cycleHit = false; this.earlyWarning = false;
          this.message = 'Telegraph · wait for STRIKE';
        }
      }
    }
  }
  root.Game = Game;
})(typeof globalThis !== 'undefined' ? globalThis : this);
