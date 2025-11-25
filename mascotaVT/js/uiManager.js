/**
 * PATRÓN DE DISEÑO: MVC / PRESENTATION LAYER (Capa de Presentación)
 * 
 * UIManager actúa como el componente View/Controller en una arquitectura MVC:
 * 
 * Responsabilidades:
 * - View: Actualiza la interfaz de usuario (barras de progreso, sprites, mensajes)
 * - Controller: Maneja eventos de la UI y los comunica al modelo (Pet)
 * - Observer: Se suscribe a cambios del modelo (Pet) para actualizar la vista
 * 
 * También implementa:
 * - PATRÓN OBSERVER: Se suscribe a Pet para recibir notificaciones de cambios
 * - PATRÓN MEDIATOR: Media entre la UI y el modelo Pet, traduciendo eventos
 * 
 * Separación de responsabilidades:
 * - Pet (Model): Lógica de negocio y estado
 * - UIManager (View/Controller): Presentación y manejo de eventos
 * - Game (Coordinator): Orquesta la interacción entre componentes
 */
class UIManager {
  constructor(pet){
    this.pet = pet;

    this.ui = {
      hunger: document.getElementById('ui-hunger'),
      happiness: document.getElementById('ui-happiness'),
      health: document.getElementById('ui-health'),
      energy: document.getElementById('ui-energy'),
      discipline: document.getElementById('ui-discipline'),
      weight: document.getElementById('ui-weight'),
      dirt: document.getElementById('ui-dirt'),
      phaseHeader: document.getElementById('ui-phase-header'),
      age: document.getElementById('ui-age'),
      healthHeader: document.getElementById('ui-health-header'),
      message: document.getElementById('message'),
      petSprite: document.getElementById('pet-sprite'),
      modal: document.getElementById('modal'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
      clock: document.getElementById('clock')
    };

    if(this.ui.modalClose) this.ui.modalClose.onclick = ()=> this.closeModal();

    document.querySelectorAll('#edge-icons button').forEach(btn=>{
      btn.onclick = ()=> this._edgeClicked(btn.dataset.action);
    });

    // animation state
    this.currentFrameIndex = 0;
    this.animIntervalId = null;
    this.animIntervalMs = 6000; // tiempo entre frames cuando está sano
    this.healthyFrames = []; // set later based on selection
  }

  init(){
    this.updateAll();
    this._updateClock();
    setInterval(()=> this._updateClock(), 1000);
    // start anim loop only when selectedFrames exist and pet is ok
    this._maybeStartAnimation();
  }

  /**
   * PATRÓN DE DISEÑO: PUBLISHER-SUBSCRIBER / EVENT BUS
   * 
   * En lugar de acoplar directamente UIManager con Game, se usa un sistema
   * de eventos personalizados (Custom Events) que desacopla los componentes.
   * 
   * Flujo:
   * 1. UIManager publica evento 'tama:action' cuando se hace clic en un botón
   * 2. Game escucha este evento y procesa la acción
   * 
   * Ventajas:
   * - Bajo acoplamiento: UIManager no conoce directamente a Game
   * - Fácil extensión: Cualquier componente puede escuchar estos eventos
   * - Comunicación asíncrona y desacoplada
   */
  _edgeClicked(action){
    document.dispatchEvent(new CustomEvent('tama:action',{detail: action}));
  }

  updateAll(){
    // Actualizar barras de progreso en el panel lateral
    if(this.ui.hunger) this.ui.hunger.value = Math.round(this.pet.hunger);
    if(this.ui.happiness) this.ui.happiness.value = Math.round(this.pet.happiness);
    if(this.ui.health) this.ui.health.value = Math.round(this.pet.health);
    if(this.ui.energy) this.ui.energy.value = Math.round(this.pet.energy);
    if(this.ui.discipline) this.ui.discipline.value = Math.round(this.pet.discipline);
    if(this.ui.weight) this.ui.weight.value = Math.round(this.pet.weight);
    if(this.ui.dirt) this.ui.dirt.value = Math.round(this.pet.dirt);
    
    // Actualizar edad, fase y salud en el header
    if(this.ui.age) {
      this.ui.age.innerText = this._formatAge(this.pet.ageSeconds);
    }
    if(this.ui.phaseHeader) {
      this.ui.phaseHeader.innerText = this.pet.getPhaseLabel();
    }
    if(this.ui.healthHeader) {
      const healthValue = Math.round(this.pet.health);
      this.ui.healthHeader.innerText = healthValue;
      // Cambiar color según el valor de salud
      if(healthValue <= 30) {
        this.ui.healthHeader.style.color = '#ff6b6b'; // Rojo para salud crítica
      } else if(healthValue <= 60) {
        this.ui.healthHeader.style.color = '#ffa500'; // Naranja para salud baja
      } else {
        this.ui.healthHeader.style.color = 'var(--accent)'; // Verde/cyan para salud buena
      }
    }

    // textual message
    if(!this.pet.alive){
      this.ui.message.innerText = '💀 Ha muerto. Pulsa Reset para volver al menú.';
      this._stopAnimation();
      // Mostrar la tumba cuando la mascota muere
      this._showStaticFrame('./assets/sprites/tumba.png');
      return;
    }

    // decide which image to show
    const isSick = this.pet.enfermo || this.pet.health <= 40;
    const isDirty = this.pet.dirt >= 3;
    const needsSad = isSick || isDirty || this.pet.hunger >= 85;

    // if no selection made, nothing to show
    if(!window.selectedFrames && !window.selectedSadFrame){
      // keep placeholder / empty
      this.ui.petSprite.style.backgroundImage = "";
      return;
    }

    // prepare healthyFrames from selectedFrames (exclude possible sad frame)
    if(window.selectedFrames){
      // remove duplicates and ensure order
      this.healthyFrames = window.selectedFrames.slice();
    }

    if(needsSad){
      // show sad frame statically
      if(window.selectedSadFrame) this._showStaticFrame(window.selectedSadFrame);
      this._stopAnimation();
    } else {
      // healthy -> animate through healthyFrames
      if(this.healthyFrames.length > 0){
        this._startAnimation();
      } else {
        // fallback: show first frame
        if(window.selectedFrames && window.selectedFrames[0]) this._showStaticFrame(window.selectedFrames[0]);
      }
    }
    if(this.pet.asleep) this.ui.message.innerText = '😴 Durmiendo';
    else if(this.pet.enfermo) this.ui.message.innerText = '🤒 Está enfermo';
    else if(this.pet.dirt >= 3) this.ui.message.innerText = '💩 Necesita limpieza';
    else if(this.pet.hunger >= 70) this.ui.message.innerText = '🍽️ Tiene hambre';
    else if(this.pet.happiness <= 30) this.ui.message.innerText = '😕 Está triste';
    else this.ui.message.innerText = '🙂 Está bien';

    // Actualizar icono de dormir/despertar según el estado
    const sleepWakeBtn = document.getElementById('sleep-wake-btn');
    if(sleepWakeBtn) {
      if(this.pet.asleep) {
        // Cuando está dormida, mostrar icono de luz (emoji) para despertar
        sleepWakeBtn.style.backgroundImage = 'none';
        sleepWakeBtn.style.fontSize = '20px';
        sleepWakeBtn.textContent = '💡';
        sleepWakeBtn.setAttribute('data-tooltip', 'Despertar');
      } else {
        // Cuando está despierta, mostrar cama para dormir
        sleepWakeBtn.style.backgroundImage = "url('assets/sprites/cama.png')";
        sleepWakeBtn.textContent = '';
        sleepWakeBtn.setAttribute('data-tooltip', 'Dormir');
      }
    }

    // attention icons
    document.querySelectorAll('#edge-icons button').forEach(b=> b.classList.remove('attention'));
    if(this.pet.attention){
      if(this.pet.hunger >= 60) this._markIcon('food');
      if(this.pet.dirt >= 2) this._markIcon('toilet');
      if(this.pet.enfermo || this.pet.health <= 60) this._markIcon('medicine');
      if(this.pet.happiness <= 40) this._markIcon('game');
    }
  }

  _showStaticFrame(framePath){
    console.log('Cargando imagen:', framePath);
    this.ui.petSprite.style.backgroundImage = `url('${framePath}')`;
    this.ui.petSprite.style.backgroundSize = 'contain';
    this.ui.petSprite.style.backgroundRepeat = 'no-repeat';
    this.ui.petSprite.style.backgroundPosition = 'center center';
  }

  _startAnimation(){
    if (this.animIntervalId) return;
    
    console.log('Iniciando animación con frames:', this.healthyFrames);
    
    // Mostrar el primer frame inmediatamente
    if (this.healthyFrames.length > 0) {
      this._showStaticFrame(this.healthyFrames[0]);
    }
    
    this.animIntervalId = setInterval(() => {
      this.currentFrameIndex = (this.currentFrameIndex + 1) % this.healthyFrames.length;
      const framePath = this.healthyFrames[this.currentFrameIndex];
      this._showStaticFrame(framePath);
    }, this.animIntervalMs);
  }

  _stopAnimation(){
    if(this.animIntervalId){
      clearInterval(this.animIntervalId);
      this.animIntervalId = null;
    }
  }

  _markIcon(name){
    const btn = document.querySelector(`#edge-icons button[data-action="${name}"]`);
    if(btn) btn.classList.add('attention');
  }

  showModal(content){
    if(!this.ui.modal) return;
    this.ui.modal.classList.remove('hidden');
    this.ui.modalBody.innerHTML = '';
    if(content instanceof HTMLElement) this.ui.modalBody.appendChild(content);
    else this.ui.modalBody.innerHTML = content;
  }

  closeModal(){
    if(!this.ui.modal) return;
    this.ui.modal.classList.add('hidden');
    this.ui.modalBody.innerHTML = '';
  }

  _updateClock(){
    if(this.ui.clock) this.ui.clock.innerText = new Date().toLocaleTimeString();
  }

  /**
   * Formatea la edad en segundos a un formato legible (días, horas, minutos, segundos)
   */
  _formatAge(seconds){
    if(seconds < 60) return `${Math.floor(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    if(minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if(hours < 24) return `${hours}h ${minutes % 60}m`;
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }

  _maybeStartAnimation(){
    // inicialmente intentamos arrancar si está todo listo
    if(window.selectedFrames && this.pet && !this.pet.enfermo && this.pet.dirt < 3){
      this._startAnimation();
    }
  }
}
