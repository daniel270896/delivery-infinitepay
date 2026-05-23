import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const [, navigate] = useLocation();

  useEffect(() => {
    // Importar GSAP e ScrollTrigger
    const script1 = document.createElement("script");
    script1.src = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js";
    document.head.appendChild(script1);

    const script2 = document.createElement("script");
    script2.src = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js";
    document.head.appendChild(script2);

    const script3 = document.createElement("script");
    script3.src = "https://unpkg.com/lenis@1.1.16/dist/lenis.min.js";
    document.head.appendChild(script3);

    // Executar animações após carregar scripts
    script3.onload = () => {
      initAnimations();
    };
  }, []);

  const initAnimations = () => {
    // @ts-ignore
    if (!window.Lenis || !window.gsap) return;

    // @ts-ignore
    const Lenis = window.Lenis;
    // @ts-ignore
    const gsap = window.gsap;
    // @ts-ignore
    const ScrollTrigger = window.ScrollTrigger;

    // Inicializar Lenis
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.registerPlugin(ScrollTrigger);

    // Animações
    window.addEventListener("load", () => {
      const tl = gsap.timeline();

      tl.from(".hero-content h1", {
        opacity: 0,
        y: -30,
        duration: 0.6,
        ease: "power2.out",
      })
        .from(".hero-content .subtitle", { opacity: 0, y: -15, duration: 0.4 }, "-=0.3")
        .from(".hero-content .body-text", { opacity: 0, y: 15, duration: 0.5 }, "-=0.2")
        .from(".hero-content .btn", {
          opacity: 0,
          scale: 0.8,
          duration: 0.4,
          ease: "back.out(1.7)",
        }, "-=0.2");
    });

    gsap.from(".feature-card", {
      scrollTrigger: {
        trigger: ".features-section",
        start: "top 80%",
      },
      opacity: 0,
      y: 40,
      stagger: 0.15,
      duration: 0.6,
      ease: "power2.out",
    });

    gsap.from(".product-card", {
      scrollTrigger: {
        trigger: ".showcase-section",
        start: "top 75%",
      },
      opacity: 0,
      scale: 0.95,
      stagger: 0.1,
      duration: 0.5,
      ease: "power1.out",
    });
  };

  const handleOrderClick = () => {
    window.open(
      "https://wa.me/51999999999?text=Olá!%20Gostaria%20de%20fazer%20um%20pedido%20do%20Era%20do%20Xis!",
      "_blank"
    );
  };

  return (
    <div className="w-full bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/20 rounded-full blur-3xl"></div>
        </div>

        <div className="hero-content relative z-10 text-center max-w-2xl mx-auto">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-red-500 via-red-600 to-red-700 bg-clip-text text-transparent">
            Era do Xis
          </h1>
          <p className="subtitle text-xl md:text-2xl text-red-400 mb-4 font-semibold">
            Smash Burger na Chapa
          </p>
          <p className="body-text text-gray-300 text-lg mb-8 leading-relaxed">
            Combos caprichados feitos na hora. Ingredientes frescos, sabor incomparável. Delivery em 30 minutos!
          </p>
          <button
            onClick={handleOrderClick}
            className="btn bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-8 py-4 rounded-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-600/50"
          >
            Fazer Pedido
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Por Que Escolher Era do Xis?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "⚡", title: "30 Min", desc: "Delivery rápido garantido" },
              { icon: "🥩", title: "Fresco", desc: "Ingredientes de qualidade premium" },
              { icon: "🚗", title: "Drive-Thru", desc: "Retire sem sair do carro" },
              { icon: "📶", title: "Wi-Fi", desc: "Gratuito para nossos clientes" },
              { icon: "😋", title: "Saboroso", desc: "Receitas exclusivas e deliciosas" },
              { icon: "⭐", title: "Avaliado", desc: "5 estrelas em satisfação" },
            ].map((feature, i) => (
              <div
                key={i}
                className="feature-card bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-xl border border-red-500/20 hover:border-red-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-600/20"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-red-400">{feature.title}</h3>
                <p className="text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="showcase-section py-20 px-4 bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Nossos Destaques</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "Smash Burger", price: "R$ 25,00", desc: "Suculento e crocante" },
              { name: "Combo Família", price: "R$ 89,90", desc: "Para toda a família" },
              { name: "Milkshake", price: "R$ 15,00", desc: "Gelado e refrescante" },
              { name: "Batatas Fritas", price: "R$ 12,00", desc: "Crocantes e salgadas" },
            ].map((product, i) => (
              <div
                key={i}
                className="product-card bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl overflow-hidden border border-red-500/20 hover:border-red-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-600/20 group cursor-pointer"
                onClick={handleOrderClick}
              >
                <div className="h-40 bg-gradient-to-br from-red-600/30 to-red-700/30 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-300">
                  🍔
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">{product.name}</h3>
                  <p className="text-red-400 font-bold text-lg mb-2">{product.price}</p>
                  <p className="text-gray-400 text-sm">{product.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">O Que Nossos Clientes Dizem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "João Silva",
                text: "Melhor smash burger que já comi! Entrega rápida e produto impecável.",
              },
              {
                name: "Maria Santos",
                text: "Adorei o atendimento! Comida fresca e saborosa. Voltarei com certeza!",
              },
              {
                name: "Pedro Costa",
                text: "Qualidade premium com preço justo. Era do Xis é top demais!",
              },
            ].map((testimonial, i) => (
              <div
                key={i}
                className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-xl border border-red-500/20"
              >
                <p className="text-gray-300 mb-4 italic">"{testimonial.text}"</p>
                <p className="text-red-400 font-bold">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-slate-900 to-slate-950 border-t border-red-500/20">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8">Pronto para Pedir?</h2>
          <p className="text-gray-300 mb-8 text-lg">
            Entre em contato conosco pelo WhatsApp ou visite nosso local em Cavalhada, Porto Alegre.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleOrderClick}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-8 py-4 rounded-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-600/50"
            >
              WhatsApp
            </button>
            <button
              onClick={() => window.open("https://maps.google.com/?q=Cavalhada,+Porto+Alegre", "_blank")}
              className="bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 px-8 py-4 rounded-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 border border-red-500/30"
            >
              Localização
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-red-500/20 py-8 px-4 text-center text-gray-400">
        <p>© 2026 Era do Xis. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
