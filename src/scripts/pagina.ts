import '@/scripts/smooth-scroll';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { iniciarNav } from '@/scripts/navigation';
import { iniciarMetricas } from '@/scripts/metricas';

type Limpieza = () => void;
type Inicio = () => void | Limpieza | Promise<void | Limpieza>;

/* Registra aquí la función de inicio de cada ejercicio (una por línea) */
const inicios: Inicio[] = [
    /* Se agregan más adelante a partir el punto 4.7.10 */
    iniciarNav, /* EJercicio 4.7.10 */
    iniciarMetricas, /* Regístrala en la lista */
];


let limpiezas: Limpieza[] = [];
let version = 0;

export async function iniciarPagina() {
    limpiarPagina();
    const miVersion = version;
    
    if (import.meta.env.DEV) console.log(`[pagina] iniciada con ${inicios.length} módulo(s)`);

    for (const inicio of inicios) {
        try {
            const limpiar = await inicio();
            if (typeof limpiar !== 'function') continue;
            if (miVersion !== version) limpiar(); // La página cambió mientras cargaba
            else limpiezas.push(limpiar);
        } catch (error) {
            console.error(`[pagina] Error en ${inicio.name || 'inicio'}`, error);
        }
    }

    if (miVersion == version) ScrollTrigger.refresh();
}

export function limpiarPagina() {
    version += 1;
    limpiezas.forEach((fn) => fn());
    limpiezas = [];    
}