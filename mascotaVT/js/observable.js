/**
 * PATRÓN DE DISEÑO: OBSERVER (Observador)
 * 
 * Este patrón permite que un objeto (Observable) notifique automáticamente
 * a múltiples objetos dependientes (Observers) sobre cambios en su estado.
 * 
 * Componentes:
 * - Observable: Mantiene una lista de observadores y notifica cambios
 * - subscribe(): Registra observadores interesados en recibir notificaciones
 * - unsubscribe(): Elimina observadores de la lista
 * - notify(): Notifica a todos los observadores cuando ocurre un cambio
 * 
 * Uso en el proyecto: La clase Pet extiende Observable para notificar
 * cambios de estado (hambre, felicidad, salud, etc.) a la UI automáticamente.
 */
class Observable {
  constructor(){ this.observers = []; }
  subscribe(fn){ if(typeof fn === 'function') this.observers.push(fn); }
  unsubscribe(fn){ this.observers = this.observers.filter(f=> f!==fn); }
  notify(){ this.observers.forEach(f=>f()); }
}
