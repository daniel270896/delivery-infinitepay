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

    // Inicializar Lenis para scroll suave
    if (window.Lenis) {
      const lenis = new window.Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
      });

      const raf = (time: number) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };

      requestAnimationFrame(raf);
    }

    // Animação do Hero Section - Fade in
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

    // Hover effects em botões
    const buttons = document.querySelectorAll('button');
    buttons.forEach((button) => {
      button.addEventListener('mouseenter', () => {
        gsap.to(button, {
          scale: 1.05,
          duration: 0.2,
          ease: 'power2.out',
        });
      });

      button.addEventListener('mouseleave', () => {
        gsap.to(button, {
          scale: 1,
          duration: 0.2,
          ease: 'power2.out',
        });
      });
    });

    // Cleanup
    return () => {
      if (ScrollTrigger) {
        ScrollTrigger.getAll().forEach((trigger: any) => trigger.kill());
      }
    };
  }, []);
}
