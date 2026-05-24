import { useEffect } from 'react';

declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
  }
}

export function useAnimations() {
  useEffect(() => {
    if (!window.gsap) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Use gsap.context() para escopo seguro — ctx.revert() desfaz TUDO ao desmontar
    // sem deixar tweens/triggers órfãos que causam insertBefore no DOM do React
    let ctx: any = null;

    try {
      ctx = gsap.context(() => {
        // Animação do Hero Section - Fade in apenas
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
          gsap.from(heroContent, {
            opacity: 0,
            y: 30,
            duration: 1,
            ease: 'power2.out',
          });
        }

        // Animações de seções — sem ScrollTrigger para evitar pinning/wrappers no DOM
        const sections = document.querySelectorAll('section');
        sections.forEach((section) => {
          const title = section.querySelector('h2');
          if (title && ScrollTrigger) {
            gsap.from(title, {
              opacity: 0,
              x: -30,
              duration: 0.8,
              scrollTrigger: {
                trigger: section,
                start: 'top 85%',
                toggleActions: 'play none none none',
                // Sem pin, sem scrub — evita wrappers no DOM
              },
              ease: 'power2.out',
            });
          }
        });
      });
    } catch (e) {
      // Silently ignore animation errors
    }

    // Cleanup — ctx.revert() desfaz todos os tweens/triggers criados neste contexto
    return () => {
      try {
        if (ctx) ctx.revert();
      } catch (e) {
        // ignore
      }
    };
  }, []);
}
