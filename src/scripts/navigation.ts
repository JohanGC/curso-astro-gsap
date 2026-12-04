import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lenis } from "@/scripts/smooth-scroll";
import { bloquearScroll, liberarScroll } from "./scroll-lock";

gsap.registerPlugin(ScrollTrigger);

export function iniciarNav(): () => void {
    const limpiezas: Array<() => void> = [];

    /* 1) Scroll Spy: marca TODOS los enlaces (Escritorio y móvil) de la sección activa */
    const secciones = gsap.utils.toArray<HTMLElement>('[data-seccion]');
    const triggers = secciones.map((seccion) =>
        ScrollTrigger.create({
            trigger: seccion,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
                document.querySelectorAll<HTMLElement>(`[data-enlace="${seccion.id}"]`)
                .forEach((enlace) => {
                    enlace.dataset.activo = String(self.isActive);
                });
            },
        }),
    );
    limpiezas.push(() => triggers.forEach((t) => t.kill()));

    /* 2) Botón <<Volver arriba>> */
    const arriba = document.querySelector<HTMLElement>('[data-arriba]');
    if (arriba) {
        gsap.set(arriba, { autoAlpha: 0, y: 20 });
        let visible = false;

        const alScroll = ({ progress }: { progress: number }) => {
            const mostrar = progress > 0.5;
            if (mostrar === visible) return;
            visible = mostrar;
            gsap.to(arriba, { autoAlpha: mostrar ? 1 : 0, y: mostrar ? 0 : 20, duration: 0.3, overwrite: "auto" });
        };
        const alClic = () => lenis.scrollTo(0, { duration: 1.5 });

        lenis.on('scroll', alScroll);
        arriba.addEventListener('click', alClic);
        limpiezas.push(() => {
            lenis.off('scroll', alScroll);
            arriba.removeEventListener('click', alClic);
            gsap.set(arriba, { clearProps: 'opacity,visibility,transform' });
        });
    }

    /* 3) Menú móvil */
    const botonMenu = document.querySelector<HTMLElement>('[data-menu-boton]');
    const menu = document.querySelector<HTMLElement>('[data-menu]');
    if (botonMenu && menu) {
        let abierto = false;
        gsap.set(menu, { autoAlpha: 0 }); // Estado inicia explícito
        
        const cambiar = (estado: boolean) => {
            if (estado === abierto) return;
            abierto = estado;
            botonMenu.setAttribute('aria-expanded', String(abierto));
            if (abierto) bloquearScroll();
            else liberarScroll();
            gsap.to(menu, { autoAlpha: abierto ? 1 : 0, duration: 0.3, overwrite: 'auto'});
        };
        
        const alBoton = () => cambiar(!abierto);
        const alEnlace = () => cambiar(false);
        const enlaces = menu?.querySelectorAll('a');
        
        botonMenu.addEventListener('click', alBoton);
        enlaces.forEach((a) => a.addEventListener('click', alEnlace));
        limpiezas.push(() => {
            if (abierto) liberarScroll();
            botonMenu?.removeEventListener('click', alBoton);
            enlaces?.forEach((a) => a.removeEventListener('click', alEnlace));
            gsap.set(menu, { clearProps: 'opacity,visibility'});
        })
    };

    /* 4) Desplazamiento suave en enlaces internos */
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((enlace) => {
        const alAncla = (e: MouseEvent) => {
            if (e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey) return;
            e.preventDefault(); // evita el salto del navegador y del ClientRouter
            e.stopPropagation(); // evita que Lenis procese el clic dos veces
            lenis.scrollTo(enlace.getAttribute('href')!, { duration: 1.5 });
        };
        enlace.addEventListener('click', alAncla);
        limpiezas.push(() => enlace.removeEventListener('click', alAncla));
    });


    return () => limpiezas.forEach((fn) => fn());
}