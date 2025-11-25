/**
 * PATRÓN DE DISEÑO: OBSERVER (implementado mediante herencia de Observable)
 * 
 * La clase Pet actúa como Subject en el patrón Observer:
 * - Extiende Observable para poder notificar cambios de estado
 * - Cada vez que cambia un atributo (hambre, felicidad, salud, etc.),
 *   llama a notify() para actualizar automáticamente la UI
 * 
 * También implementa un PATRÓN DE ESTADO implícito:
 * - La mascota tiene diferentes estados: alive, asleep, enfermo, attention
 * - El comportamiento de los métodos varía según el estado actual
 * - La fase de vida (egg, baby, child, teen, adult) representa estados del ciclo de vida
 */
class Pet extends Observable {
  constructor(name, stats){
    super();
    this.name = name;
    this.hunger = stats.hunger;
    this.happiness = stats.happiness;
    this.health = stats.health;
    this.energy = stats.energy;
    this.discipline = stats.discipline;
    this.weight = stats.weight;
    this.dirt = stats.dirt;
    this.phase = stats.phase;
    this.ageSeconds = stats.ageSeconds || 0;
    this.enfermo = false;
    this.asleep = false;
    this.alive = true;
    this.attention = false;

    this._phaseTimers = { egg:30, baby:180, child:600, teen:1200 };
    this._tickCount = 0;
  }

  meal(){ if(!this.alive) return; this.hunger = Math.max(0,this.hunger-30); this.weight = Math.min(100,this.weight+5); this.happiness = Math.min(100,this.happiness+4); this._checkSicknessFromWeight(); this.notify(); }
  snack(){ if(!this.alive) return; this.hunger = Math.max(0,this.hunger-10); this.happiness = Math.min(100,this.happiness+18); this.weight = Math.min(100,this.weight+7); if(this.weight>80 && Math.random()<0.25) this.enfermar(); this.notify(); }
  lightToggle(){ if(!this.alive) return; this.asleep = !this.asleep; if(this.asleep) this.energy = Math.min(100,this.energy+20); this.notify(); }
  play(minigameResult={win:false}){ if(!this.alive) return; if(minigameResult.win){ this.happiness = Math.min(100,this.happiness+25); this.energy = Math.max(0,this.energy-12);} else { this.happiness = Math.min(100,this.happiness+8); this.energy = Math.max(0,this.energy-6);} this.notify(); }
  medicine(){ if(!this.alive) return; if(this.enfermo){ this.enfermo=false; this.health = Math.min(100,this.health+30); this.happiness = Math.max(0,this.happiness-5);} else { this.happiness = Math.max(0,this.happiness-6);} this.notify(); }
  toilet(){ if(!this.alive) return; if(this.dirt>0){ this.dirt = Math.max(0,this.dirt-1); this.happiness = Math.min(100,this.happiness+5);} else { this.happiness = Math.max(0,this.happiness-3);} this.notify(); }
  disciplineAction(){ if(!this.alive) return; this.discipline = Math.min(100,this.discipline+8); this.happiness = Math.max(0,this.happiness-7); this.notify(); }
  enfermar(){ if(!this.alive) return; this.enfermo = true; this.health = Math.max(0,this.health-20); this.notify(); }

  _checkSicknessFromWeight(){ if(this.weight>90 && Math.random()<0.15) this.enfermar(); }

  tick(dt=1){
    if(!this.alive) return;
    this.ageSeconds += dt;
    this._tickCount++;

    if(!this.asleep){
      this.hunger = Math.min(100, this.hunger + 0.6*dt);
      this.energy = Math.max(0, this.energy - 0.4*dt);
      this.happiness = Math.max(0, this.happiness - 0.05*dt);
    } else {
      this.energy = Math.min(100, this.energy + 0.4*dt);
    }

    if(this._tickCount % 12 === 0 && Math.random() < 0.35) this.dirt = Math.min(10, this.dirt+1);

    if(this.dirt >= 3){ this.health = Math.max(0, this.health - 0.5*dt); if(Math.random() < 0.01*dt) this.enfermar(); }
    if(this.hunger >= 80) this.health = Math.max(0, this.health - 0.4*dt);
    if(this.energy <= 0){ this.happiness = Math.max(0, this.happiness - 0.6*dt); this.health = Math.max(0, this.health - 0.5*dt); }
    if(this.enfermo) this.health = Math.max(0, this.health - 0.8*dt);

    this.attention = (this.hunger >= 60 || this.dirt >= 2 || this.health <= 70 || this.enfermo || this.happiness <= 35);

    if(this.health <= 0) this.die();

    this._maybeEvolve();
    this.notify();
  }

  _maybeEvolve(){
    const s = this.ageSeconds, T = this._phaseTimers;
    if(this.phase==='egg' && s>=T.egg) this.phase='baby';
    else if(this.phase==='baby' && s>= T.egg+T.baby) this.phase='child';
    else if(this.phase==='child' && s>= T.egg+T.baby+T.child) this.phase='teen';
    else if(this.phase==='teen' && s>= T.egg+T.baby+T.child+T.teen) this.phase='adult';
  }

  die(){ this.alive=false; this.attention=false; this.notify(); }
  reset(){ const fresh = PetFactory.create(this.name); Object.assign(this, fresh); this.notify(); }
  getPhaseLabel(){ return {egg:'Huevo', baby:'Bebé', child:'Niño', teen:'Adolescente', adult:'Adulto'}[this.phase]; }
}
