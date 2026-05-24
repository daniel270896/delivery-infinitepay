import { useEffect } from 'react';

declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
    Lenis: any;
  }
}

export function useAnimations() {
  useEffect(() => {
    // Verificar se GSAP está disponível
    if (!window.gsap) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    // Registrar ScrollTrigger
    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // NOTA: Lenis removido — causava conflito com o DOM do React ao navegar entre páginas
    // (NotFoundError: insertBefore). O scroll nativo do browser é suficiente.

    // Animação do Hero Section - Fade in
    try {
      const heroContent = document.querySelector('.hero-content');
      if (heroContent) {
        gsap.from(heroContent, {
          opacity: 0,
          y: 30,
          duration: 1,
          ease: 'power2.out',
        });
      }

      // Animações de Scroll - Cards do catálogo
      const productCards = document.querySelectorAll('[data-product-card]');
      productCards.forEach((card, index) => {
        gsap.from(card, {
          opacity: 0,
          y: 50,
          duration: 0.8,
          delay: index * 0.1,
          scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            end: 'top 50%',
            scrub: false,
            markers: false,
          },
          ease: 'power2.out',
        });
      });

      // Animações de Scroll - Seções
      const sections = document.querySelectorAll('section');
      sections.forEach((section) => {
        const title = section.querySelector('h2');
        if (title) {
          gsap.from(title, {
            opacity: 0,
            x: -30,
            duration: 0.8,
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              end: 'top 50%',
              scrub: false,
              markers: false,
            },
            ease: 'power2.out',
          });
        }
      });
    } catch (e) {
      // Silently ignore animation errors
    }

    // Cleanup — mata ScrollTriggers ao desmontar
    return () => {
      if (ScrollTrigger) {
        try {
          ScrollTrigger.getAll().forEach((trigger: any) => trigger.kill());
        } catch (e) {
          // ignore
        }
      }
      if (gsap) {
        try {
          gsap.killTweensOf('*');
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);
}
