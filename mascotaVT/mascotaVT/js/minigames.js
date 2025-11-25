/**
 * PATRÓN DE DISEÑO: STRATEGY (Estrategia)
 * 
 * Cada clase de minijuego (LeftRightGame, HigherLowerGame, PiedraPapelTijeraGame)
 * implementa la misma interfaz: un método start(resolve) que recibe un callback.
 * 
 * Esto permite que Game._startMiniGame() trate todos los juegos de manera uniforme,
 * sin conocer los detalles específicos de implementación de cada uno.
 * 
 * Características comunes:
 * - Constructor recibe ui (UIManager)
 * - Método start(resolve) inicia el juego y recibe un callback para reportar resultados
 * - Cada juego maneja su propia lógica interna de manera independiente
 */
class LeftRightGame {
  constructor(ui){ this.ui = ui; this.targetCount = 5; this.currentWins = 0; }
  start(resolve){ this.resolve = resolve; this.currentWins = 0; this._round(); }
  _round(){
    const dir = Math.random() < 0.5 ? 'left' : 'right';
    const container = document.createElement('div');
    container.innerHTML = `<p>¿Izquierda o Derecha?</p>
      <div style="display:flex; gap:8px; justify-content:center; margin-top:8px;">
        <button id="lr-left" class="fancy-btn small">⬅️</button>
        <button id="lr-right" class="fancy-btn small">➡️</button>
      </div>
      <p id="lr-status" style="text-align:center;margin-top:8px;"></p>`;
    this.ui.showModal(container);
    document.getElementById('lr-left').onclick = ()=>this._choose('left', dir);
    document.getElementById('lr-right').onclick = ()=>this._choose('right', dir);
  }
  _choose(choice, dir){
    const status = document.getElementById('lr-status');
    if(choice === dir){ this.currentWins++; status.innerText = '¡Acertaste!'; }
    else { status.innerText = 'Fallaste'; }
    if(this.currentWins >= this.targetCount){ this.ui.closeModal(); this.resolve({win:true}); }
    else setTimeout(()=> this._round(), 700);
  }
}

class HigherLowerGame {
  constructor(ui){ this.ui = ui; this.target = 3; this.score = 0; }
  start(resolve){ this.resolve = resolve; this.score = 0; this.prev = Math.floor(Math.random()*9)+1; this._show(); }
  _show(){
    const container = document.createElement('div');
    container.innerHTML = `<p>Número actual: <strong id="num">${this.prev}</strong></p>
      <div style="display:flex; gap:10px; justify-content:center; margin-top:8px;">
        <button id="higher" class="fancy-btn small">🔺 Más alto</button>
        <button id="lower" class="fancy-btn small">🔻 Más bajo</button>
      </div>
      <p id="hl-status" style="text-align:center;margin-top:8px;"></p>`;
    this.ui.showModal(container);
    document.getElementById('higher').onclick = ()=>this._guess('higher');
    document.getElementById('lower').onclick = ()=>this._guess('lower');
  }
  _guess(direction){
    const next = Math.floor(Math.random()*9)+1;
    const status = document.getElementById('hl-status');
    const correct = (direction==='higher') ? (next>this.prev) : (next<this.prev);
    if(next === this.prev){ status.innerText = `Empate (${next}). No cuenta.`; this.prev = next; return; }
    if(correct){ this.score++; status.innerText = `¡Correcto! Siguiente: ${next}`; } else { status.innerText = `Fallaste. Siguiente: ${next}`; }
    this.prev = next;
    if(this.score >= this.target){ setTimeout(()=>{ this.ui.closeModal(); this.resolve({win:true}); }, 800); }
    else setTimeout(()=> this._show(), 700);
  }
}

class PiedraPapelTijeraGame {
  constructor(ui) { 
    this.ui = ui; 
    this.roundsToWin = 2;
    this.playerScore = 0;
    this.petScore = 0;
    this.choices = ['piedra', 'papel', 'tijera'];
    this.emojiMap = {
      'piedra': '✊',
      'papel': '✋',
      'tijera': '✌️'
    };
  }

  start(resolve) {
    this.resolve = resolve;
    this.playerScore = 0;
    this.petScore = 0;
    this._showGame();
  }

  _showGame() {
    const container = document.createElement('div');
    container.innerHTML = `
      <h3 style="text-align:center; margin-top:0;">Piedra, Papel o Tijera</h3>
      <p style="text-align:center;">El primero en ganar ${this.roundsToWin} rondas gana</p>
      <div style="display:flex; justify-content:space-around; margin:20px 0;">
        <div style="text-align:center;">
          <div style="font-size:40px;">${this.emojiMap['piedra']}</div>
          <button class="fancy-btn small" data-choice="piedra">Piedra</button>
        </div>
        <div style="text-align:center;">
          <div style="font-size:40px;">${this.emojiMap['papel']}</div>
          <button class="fancy-btn small" data-choice="papel">Papel</button>
        </div>
        <div style="text-align:center;">
          <div style="font-size:40px;">${this.emojiMap['tijera']}</div>
          <button class="fancy-btn small" data-choice="tijera">Tijera</button>
        </div>
      </div>
      <div id="ppt-status" style="text-align:center; min-height:60px; margin:10px 0;">
        <p>Elige una opción para comenzar</p>
      </div>
      <div style="display:flex; justify-content:space-around; margin-top:20px;">
        <div style="text-align:center;">
          <div>Tú: <strong>${this.playerScore}</strong></div>
        </div>
        <div style="text-align:center;">
          <div>Mascota: <strong>${this.petScore}</strong></div>
        </div>
      </div>`;

    this.ui.showModal(container);

    // Agregar manejadores de eventos a los botones
    container.querySelectorAll('[data-choice]').forEach(button => {
      button.onclick = (e) => this._playRound(e.target.dataset.choice);
    });
  }

  _playRound(playerChoice) {
    const petChoice = this.choices[Math.floor(Math.random() * this.choices.length)];
    const statusDiv = document.getElementById('ppt-status');
    
    // Determinar el ganador de la ronda
    let result;
    if (playerChoice === petChoice) {
      result = 'Empate';
    } else if (
      (playerChoice === 'piedra' && petChoice === 'tijera') ||
      (playerChoice === 'papel' && petChoice === 'piedra') ||
      (playerChoice === 'tijera' && petChoice === 'papel')
    ) {
      result = 'Ganaste';
      this.playerScore++;
    } else {
      result = 'La mascota gana';
      this.petScore++;
    }

    // Actualizar la interfaz
    statusDiv.innerHTML = `
      <p>Tú elegiste: <strong>${playerChoice} ${this.emojiMap[playerChoice]}</strong></p>
      <p>La mascota eligió: <strong>${petChoice} ${this.emojiMap[petChoice]}</strong></p>
      <p><strong>${result} esta ronda!</strong></p>
      <p>${this.playerScore} - ${this.petScore}</p>`;

    // Actualizar los contadores
    const scores = document.querySelectorAll('#ppt-status + div strong');
    if (scores.length >= 2) {
      scores[0].textContent = this.playerScore;
      scores[1].textContent = this.petScore;
    }

    // Verificar si hay un ganador
    if (this.playerScore >= this.roundsToWin || this.petScore >= this.roundsToWin) {
      setTimeout(() => {
        this.ui.closeModal();
        this.resolve({ win: this.playerScore > this.petScore });
      }, 1500);
    }
  }
}

