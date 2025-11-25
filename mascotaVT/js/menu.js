// ======== PERSONAJES ========

/**
 * PATRÓN DE DISEÑO: DATA-DRIVEN / CONFIGURATION OBJECT
 * 
 * Los personajes se definen como objetos de configuración que contienen
 * toda la información necesaria (nombre, frames de animación, frame de enfermedad).
 * 
 * Ventajas:
 * - Separación de datos y lógica
 * - Fácil agregar nuevos personajes sin modificar código
 * - Configuración centralizada y mantenible
 */
const CHARACTERS = [
    {
        name: "Huevo",
        frames: [
            "./assets/sprites/huevoserio.png",
            "./assets/sprites/huevofeliz.png",
            "./assets/sprites/huevobotella.png",
            "./assets/sprites/huevocalabaza.png",
            "./assets/sprites/huevofiesta.png"
        ],
        sickFrame: "./assets/sprites/huevotriste.png"
    },
    {
        name: "Mochi",
        frames: [
            "./assets/sprites/mochinormal.png",
            "./assets/sprites/mochifeliz.png",
            "./assets/sprites/mochibailando.png",
            "./assets/sprites/mochiham.png",
            "./assets/sprites/mochisombrero.png"
        ],
        sickFrame: "./assets/sprites/mochicansado.png"
    }
];

let selectedCharacter = null;
window.selectedCharacter = null; // Hacer accesible globalmente

// ======== CARGAR SELECCIÓN ========

/**
 * PATRÓN DE DISEÑO: BUILDER (Constructor) - Implementación implícita
 * 
 * Esta función construye dinámicamente elementos de UI basándose en
 * los datos de CHARACTERS. Crea elementos DOM, configura sus propiedades
 * y los ensambla en el contenedor.
 * 
 * También implementa:
 * - PATRÓN TEMPLATE METHOD: El proceso de creación sigue un patrón
 *   consistente para cada personaje (crear div → configurar → agregar evento → añadir)
 * - PATRÓN OBSERVER: Los elementos creados actúan como observables que
 *   notifican cambios de selección mediante eventos onclick
 */
function loadCharacterMenu() {
    const container = document.getElementById("character-select");

    CHARACTERS.forEach(c => {
        const div = document.createElement("div");
        div.classList.add("character-option");
        div.style.backgroundImage = `url('${c.frames[0]}')`;

        div.onclick = () => {
            document.querySelectorAll(".character-option")
                .forEach(o => o.classList.remove("selected"));

            div.classList.add("selected");

            selectedCharacter = c;
            window.selectedCharacter = c;

            _checkCanStart();
        };

        container.appendChild(div);
    });
}

/**
 * PATRÓN DE DISEÑO: VALIDATOR / GUARD
 * 
 * Esta función valida el estado del formulario antes de permitir
 * que el usuario inicie el juego. Actúa como un guardián que
 * controla cuándo una acción puede ejecutarse.
 * 
 * Implementa validación de estado:
 * - Verifica que se haya seleccionado un personaje
 * - Verifica que se haya ingresado un nombre
 * - Habilita/deshabilita el botón según el estado
 */
function _checkCanStart() {
    const nameInput = document.getElementById("pet-name-input");
    const startBtn = document.getElementById("start-btn");
    
    if (selectedCharacter && nameInput && nameInput.value.trim() !== "") {
        startBtn.disabled = false;
    } else {
        startBtn.disabled = true;
    }
}

loadCharacterMenu();

// ======== VALIDAR NOMBRE ========

const nameInput = document.getElementById("pet-name-input");
if (nameInput) {
    nameInput.addEventListener("input", _checkCanStart);
    nameInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter" && !document.getElementById("start-btn").disabled) {
            document.getElementById("start-btn").click();
        }
    });
}

// ======== INICIAR JUEGO ========

/**
 * PATRÓN DE DISEÑO: FACADE (Fachada)
 * 
 * Esta función actúa como una fachada que simplifica la inicialización
 * compleja del juego. Oculta la complejidad de:
 * - Configurar variables globales
 * - Actualizar el DOM
 * - Resetear instancias previas
 * - Crear nueva instancia del juego
 * 
 * Proporciona una interfaz simple (un clic) para un proceso complejo.
 */
document.getElementById("start-btn").onclick = () => {
    if (!selectedCharacter) return;

    const petName = document.getElementById("pet-name-input").value.trim() || "Tamy";
    window.petName = petName;

    // PATRÓN: TRANSFER OBJECT / DATA TRANSFER
    // Se transfieren datos de configuración del menú al juego mediante
    // variables globales (window.selectedFrames, window.selectedSadFrame)
    window.selectedFrames = selectedCharacter.frames;
    window.selectedSadFrame = selectedCharacter.sickFrame;

    // Actualizar el título con el nombre de la mascota
    const gameTitle = document.getElementById("game-title");
    if (gameTitle) {
        gameTitle.textContent = `🐾 ${petName}`;
    }

    // Resetear instancia del juego si existe para crear una nueva
    if (window.game) {
        Game.instance = null;
        window.game = null;
    }

    document.getElementById("start-menu").classList.add("hidden");
    document.getElementById("stage").classList.remove("hidden");
    
    // Crear nueva instancia del juego
    window.game = new Game();
};
