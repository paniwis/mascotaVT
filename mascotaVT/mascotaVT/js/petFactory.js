/**
 * PATRÓN DE DISEÑO: FACTORY (Fábrica)
 * 
 * Este patrón encapsula la lógica de creación de objetos, proporcionando
 * una interfaz centralizada para crear instancias con configuración predefinida.
 * 
 * Ventajas:
 * - Centraliza la lógica de creación de objetos
 * - Facilita cambios en la inicialización sin modificar código cliente
 * - Proporciona valores por defecto consistentes
 * - Simplifica la creación de objetos complejos
 * 
 * Uso en el proyecto: Crea instancias de Pet con valores iniciales
 * estandarizados, evitando duplicación de código y asegurando consistencia.
 */
class PetFactory {
  static create(name = "Tamy"){
    return new Pet(name, {
      hunger: 40,
      happiness: 60,
      health: 100,
      energy: 80,
      discipline: 50,
      weight: 30,
      dirt: 0,
      phase: 'egg',
      ageSeconds: 0
    });
  }
}
