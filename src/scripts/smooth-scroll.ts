import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Este bloque captura el scroll con  Lenis y lo entrega a GSAP, que es la que mueve los elementos con ScrollTrigger
export const lenis = new Lenis({
    lerp: 0.1,
    autoRaf: false, // El bucle lo da el ticker de GSAP
    anchors: true, // Los enlaces #id se desplazan con suavidad 
});

// 1. Cada vez que Lenis mueve el scroll, ScrollTrigger se actualiza
lenis.on('scroll', ScrollTrigger.update);

// 2. El ticker de GSAP impulsa a Lenis (GSAP de segundos, Lenis espera milisegundos)
gsap.ticker.add((time) => {
    lenis.raf(time * 1000); // GSAP entrega segundos; Lenis espera milisegundos
});

// 3. Evita saltos cuando la pestaña se relentiza
gsap.ticker.lagSmoothing(0);

// Solo en desarrollo: permite probar lenis.stop() / lenis.start() en la consola
if (import.meta.env.DEV) (window as unknown as { lenis: Lenis }).lenis = lenis;