import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function iniciarMetricas(): () => void {
    const raiz = document.querySelector<HTMLElement>('[data-metricas]');
    if (!raiz) return () => {};

    const formato = new Intl.NumberFormat('es-CO');
    const mm = gsap.matchMedia();

    /* Movimiento reducido: todavía visibke y con su valor final */
    mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(gsap.utils.toArray('[data-metrica]', raiz), { autoAlpha: 1 });
    });

    /* Movimiento normal: entrada + contenedores */
    mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tarjetas = gsap.utils.toArray<HTMLElement>('[data-metrica]', raiz);
        const contadores = gsap.utils.toArray<HTMLElement>('[data-contador]', raiz);

        ScrollTrigger.batch(tarjetas, {
            start: 'top 85%',
            once: true,
            onEnter: (els) => 
                gsap.fromTo(
                    els,
                    { y: 40, autoAlpha: 0 },
                    { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.12 }
                ),
    });

    contadores.forEach((el) => {
        const destino = Number(el.dataset.valor);
        const estado = { valor: 0 };
        el.textContent = '0';

        gsap.to(estado, {
            valor: destino,
            duration: 2,
            ease: 'power1.out',
            snap: { valor: 1 },
            onUpdate: () => {
                el.textContent = formato.format(estado.valor);
            },
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            });
        });

    });

    /* Inclinación 3D: solo con ratón y movimiento normal */
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
        const limpiezas: Array<() => void> = [];

        gsap.utils.toArray<HTMLElement>('[data-tilt]', raiz).forEach((card) => {
            const alMover = (e: MouseEvent) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                gsap.to(card, {
                    rotationX: px * 16,
                    rotationY: -py * 16,
                    transformPerspective: 800,
                    duration: 0.4,
                    ease: 'power2.out',
                    overWrite: 'auto',
                });
        };

        const alSalir = () => {
            gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' })
        };

        card.addEventListener('mousemove', alMover);
        card.addEventListener('mouseleave', alSalir);
        limpiezas.push(() => {
            card.removeEventListener('mousemove', alMover);
            card.removeEventListener('mouseleave', alSalir);
        });
    });

    return () => limpiezas.forEach((fn) => fn());
    
    });
return () => mm.revert();
}