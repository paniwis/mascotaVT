/**
 * PATRÓN DE DISEÑO: SINGLETON (Instancia Única)
 * 
 * Este patrón asegura que solo exista una instancia de la clase Game
 * en toda la aplicación, proporcionando un punto de acceso global.
 * 
 * Características:
 * - static instance: Variable estática que almacena la única instancia
 * - Constructor verifica si ya existe una instancia antes de crear una nueva
 * - Si existe, retorna la instancia existente (if(Game.instance) return Game.instance)
 * - Si no existe, crea una nueva y la almacena en Game.instance
 * 
 * Ventajas:
 * - Controla el acceso a recursos compartidos (pet, ui, games)
 * - Evita múltiples inicializaciones que podrían causar conflictos
 * - Proporciona un punto único de acceso al estado del juego
 */
class Game {
  static instance = null;
  constructor(){
    if(Game.instance) return Game.instance;

    const petName = window.petName || 'Tamy';
    this.pet = PetFactory.create(petName);
    this.ui = new UIManager(this.pet);

    this.pet.subscribe(()=> this.ui.updateAll());

    // PATRÓN DE DISEÑO: STRATEGY (Estrategia)
    // Se almacenan diferentes estrategias de juego que pueden intercambiarse
    // Cada minijuego implementa la misma interfaz (método start())
    this.games = {
      leftRight: new LeftRightGame(this.ui),
      higherLower: new HigherLowerGame(this.ui),
      piedraPapelTijera: new PiedraPapelTijeraGame(this.ui)
    };

    // PATRÓN DE DISEÑO: PUBLISHER-SUBSCRIBER / EVENT BUS
    // Game se suscribe a eventos 'tama:action' publicados por UIManager
    // Esto mantiene un bajo acoplamiento entre componentes
    document.addEventListener('tama:action', e=> this._handleAction(e.detail));
    const resetBtn = document.getElementById('resetBtn');
    if(resetBtn) resetBtn.onclick = ()=> this._reset();

    this._last = Date.now();
    setInterval(()=> this._loop(), 1000);

    this.ui.init();
    Game.instance = this;
  }

  _loop(){
    const now = Date.now();
    const dt = Math.floor((now - this._last)/1000) || 1;
    this._last = now;
    this.pet.tick(dt);
  }

  /**
   * PATRÓN DE DISEÑO: COMMAND (Comando) - Implementación implícita
   * 
   * Este método actúa como un invocador que traduce acciones (comandos)
   * en llamadas a métodos específicos del objeto Pet.
   * 
   * Cada acción del usuario se convierte en un comando que modifica
   * el estado de la mascota. El patrón Command encapsula una solicitud
   * como un objeto, permitiendo parametrizar clientes con diferentes solicitudes.
   * 
   * En este caso, las acciones son strings que se mapean a métodos específicos.
   */
  _handleAction(action){
    if(!this.pet.alive) return;
    switch(action){
      case 'food': this.pet.meal(); break;
      case 'snack': this.pet.snack(); break;
      case 'light': this.pet.lightToggle(); break;
      case 'game': this._openGamesMenu(); break;
      case 'medicine': this.pet.medicine(); break;
      case 'toilet': this.pet.toilet(); break;
      case 'discipline': this.pet.disciplineAction(); break;
    }
  }

  _openGamesMenu(){
    const container = document.createElement('div');
    container.innerHTML = `<p>Elige minijuego</p>
      <div style="display:flex; flex-direction: column; gap:8px; justify-content:center; margin-top:8px; align-items: center;">
        <button id="g1" class="fancy-btn" style="width: 280px; padding: 10px 20px; font-size: 14px;">Izquierda/Derecha</button>
        <button id="g2" class="fancy-btn" style="width: 280px; padding: 10px 20px; font-size: 14px;">Más Alto/Más Bajo</button>
        <button id="g3" class="fancy-btn" style="width: 280px; padding: 10px 20px; font-size: 14px;">Piedra, Papel o Tijera</button>
      </div>`;
    this.ui.showModal(container);
    document.getElementById('g1').onclick = ()=> this._startMiniGame(this.games.leftRight);
    document.getElementById('g2').onclick = ()=> this._startMiniGame(this.games.higherLower);
    document.getElementById('g3').onclick = ()=> this._startMiniGame(this.games.piedraPapelTijera);
  }

  /**
   * PATRÓN DE DISEÑO: STRATEGY (Estrategia) - Uso del patrón
   * 
   * Este método recibe cualquier estrategia de juego (gameStrategy) que
   * implemente el método start(). No necesita conocer los detalles internos
   * de cada minijuego, solo la interfaz común.
   * 
   * Ventajas:
   * - Permite intercambiar algoritmos en tiempo de ejecución
   * - Facilita agregar nuevos minijuegos sin modificar este código
   * - Separa la lógica de cada juego de la lógica principal
   */
  _startMiniGame(gameStrategy){
    gameStrategy.start(result=> { this.pet.play(result); });
  }

  _reset(){
    if(confirm('¿Volver al menú de inicio para crear una nueva mascota?')){
      this._returnToMenu();
    }
  }

  _returnToMenu(){
    // Ocultar el juego
    document.getElementById("stage").classList.add("hidden");
    // Mostrar el menú de inicio
    document.getElementById("start-menu").classList.remove("hidden");
    // Limpiar selecciones
    window.selectedFrames = null;
    window.selectedSadFrame = null;
    window.petName = null;
    // Resetear el input de nombre
    const nameInput = document.getElementById("pet-name-input");
    if(nameInput) nameInput.value = '';
    // Deshabilitar botón de inicio
    const startBtn = document.getElementById("start-btn");
    if(startBtn) startBtn.disabled = true;
    // Limpiar selección de personaje
    document.querySelectorAll(".character-option").forEach(o => o.classList.remove("selected"));
    // Resetear variable de personaje seleccionado
    if(typeof window.selectedCharacter !== 'undefined') {
      window.selectedCharacter = null;
    }
    // Resetear instancia del juego
    Game.instance = null;
    window.game = null;
  }
}

// Solo crear instancia automáticamente si no existe (cuando se carga la página por primera vez)
window.addEventListener('DOMContentLoaded', ()=> { 
  // No crear automáticamente, se creará cuando se inicie el juego desde el menú
});
