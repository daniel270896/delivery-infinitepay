import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronRight, ChevronLeft, MapPin, Phone, Shield } from "lucide-react";
import { useState, useRef, useEffect } from "react";

const SITE_CONFIG = {
  name: "Era do Xis",
  subtitle: "Burger artesanal & rápido",
  location: {
    city: "PORTO ALEGRE",
    state: "RS",
    address: "CAVALHADA - PORTO ALEGRE, RS",
  },
  backgroundImage: "https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg",
  colors: {
    primary: "#D32F2F",
    primaryLight: "#FF6659",
    secondary: "#5D4037",
    accent: "#FFC107",
    gradientHero: "linear-gradient(135deg, rgba(211,47,47,0.95) 0%, rgba(93,64,55,1) 100%)",
    gradientFeatures: "linear-gradient(135deg, rgba(45,45,45,0.95) 0%, rgba(33,33,33,1) 100%)",
    gradientPrice: "linear-gradient(135deg, rgba(93,64,55,0.95) 0%, rgba(62,39,35,1) 100%)",
    gradientTrust: "linear-gradient(135deg, rgba(211,47,47,0.9) 0%, rgba(93,64,55,1) 100%)",
  },
  sections: {
    intro: {
      display: "Era do Xis",
      subtitle: "Burger artesanal & rápido",
      badge: "Entrega rápida em ",
      body: "Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.",
      cta: "Pedir Delivery",
    },
    showcase: {
      display: "Nossos Favoritos",
      subtitle: "Cardápio",
      items: [
        {
          name: "Smash Burger Artesanal",
          description: "Hambúrguer smash de 180g com queijo cheddar derretido, pão brioche maçaricado e molho especial da casa",
          price: "R$ 32",
          image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p0.png",
        },
        {
          name: "Combo Família (4 pessoas)",
          description: "2 smash burgers, 2 porções grandes de batatas rústicas e 4 refrigerantes",
          price: "R$ 89",
          image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p1.png",
        },
        {
          name: "Milkshake Ovomaltine",
          description: "Milkshake cremoso de baunilha com calda de ovomaltine, whipped cream e raspas de chocolate belga",
          price: "R$ 24",
          image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p2.png",
        },
        {
          name: "Batatas Rústicas Premium",
          description: "Porção grande de batatas rústicas com cheddar cremoso e bacon crocante",
          price: "R$ 28",
          image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p3.png",
        },
      ],
    },
    features: {
      display: "Nosso Diferencial",
      items: [
        "Delivery em até 30 minutos",
        "Ingredientes frescos todos os dias",
        "Ambiente climatizado e acolhedor",
        "Drive-thru rápido e eficiente",
        "Carne 100% bovina selecionada",
        "Wi-Fi gratuito e espaço kids",
      ],
    },
    testimonials: {
      display: "Quem Ama",
      items: [
        "O smash burger é simplesmente o melhor da cidade! Carne suculenta, pão macio e cheddar derretido na medida certa. — Carlos M.",
        "Peço delivery toda semana. Chega quentinho, embalagem impecável e nunca passam de 25 minutos. Serviço sensacional! — Fernanda L.",
        "O milkshake de ovomaltine tem uma cremosidade surreal. Meus filhos adoram e eu sou viciado nas batatas rústicas com bacon. — Ricardo S.",
      ],
    },
    map: {
      display: "Localização",
      address: "CAVALHADA - PORTO ALEGRE, RS",
    },
    contact: {
      display: "Entre em Contato",
      cta: "Chamar",
    },
  },
};

export default function Home() {
  const [, navigate] = useLocation();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const checkScroll = () => {
      if (carouselRef.current) {
        setCanScrollLeft(carouselRef.current.scrollLeft > 0);
        setCanScrollRight(
          carouselRef.current.scrollLeft < 
          carouselRef.current.scrollWidth - carouselRef.current.clientWidth - 10
        );
      }
    };
    checkScroll();
    const carousel = carouselRef.current;
    carousel?.addEventListener("scroll", checkScroll);
    return () => carousel?.removeEventListener("scroll", checkScroll);
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 400;
      const newScroll = direction === "left" 
        ? carouselRef.current.scrollLeft - scrollAmount
        : carouselRef.current.scrollLeft + scrollAmount;
      
      carouselRef.current.scrollTo({ left: newScroll, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Hero Section */}
      <section
        className="relative w-full h-screen flex items-center justify-center"
        style={{
          backgroundImage: `${SITE_CONFIG.colors.gradientHero}, url('${SITE_CONFIG.backgroundImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        {/* Navigation Bar */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-sm border-b border-gray-800">
          <div className="max-w-full px-6 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold">{SITE_CONFIG.name}</h1>
            <Button
              className="bg-orange-600 hover:bg-orange-700 rounded-full"
              onClick={() => navigate("/catalog")}
            >
              Pedir Delivery
            </Button>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
          <div
            className="inline-block px-6 py-2 rounded-full mb-8 text-sm font-semibold mb-6"
            style={{ backgroundColor: SITE_CONFIG.colors.accent, color: "#000" }}
          >
            {SITE_CONFIG.sections.intro.badge}30 minutos
          </div>
          <h1 className="text-7xl font-bold mb-4 leading-tight">{SITE_CONFIG.sections.intro.display}</h1>
          <p className="text-3xl font-light mb-4">{SITE_CONFIG.sections.intro.subtitle}</p>
          <p className="text-lg text-gray-200 mb-12 leading-relaxed">
            {SITE_CONFIG.sections.intro.body}
          </p>
          <Button
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white px-10 py-7 text-lg rounded-full font-semibold"
            onClick={() => navigate("/catalog")}
          >
            {SITE_CONFIG.sections.intro.cta}
            <ChevronRight className="ml-3 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Payment Security Section */}
      <section className="w-full bg-black py-12 px-6 border-b border-gray-900 overflow-hidden">
        <div className="max-w-full">
          <div className="flex items-center justify-center gap-3 mb-8">
            <Shield className="w-5 h-5" style={{ color: SITE_CONFIG.colors.primary }} />
            <h3 className="text-xs font-bold tracking-widest">PAGAMENTO SEGURO</h3>
          </div>
          
          {/* Carousel de Bandeiras */}
          <div className="overflow-hidden">
            <div className="flex gap-16 items-center justify-center py-4 animate-scroll" style={{
              animation: 'scroll 30s linear infinite',
            }}>
              {/* Primeira sequência */}
              {["Mastercard", "Elo", "American Express", "Visa"].map((card, i) => (
                <div key={`first-${i}`} className="flex-shrink-0 text-gray-400 font-semibold text-sm whitespace-nowrap">
                  {card}
                </div>
              ))}
              {/* Segunda sequência (para efeito de loop contínuo) */}
              {["Mastercard", "Elo", "American Express", "Visa"].map((card, i) => (
                <div key={`second-${i}`} className="flex-shrink-0 text-gray-400 font-semibold text-sm whitespace-nowrap">
                  {card}
                </div>
              ))}
            </div>
          </div>
          
          <style>{`
            @keyframes scroll {
              0% {
                transform: translateX(0);
              }
              100% {
                transform: translateX(-50%);
              }
            }
            .animate-scroll {
              animation: scroll 30s linear infinite;
            }
          `}</style>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="w-full bg-black py-24 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: SITE_CONFIG.colors.primary }}
              />
              <span className="text-xs font-bold tracking-widest" style={{ color: SITE_CONFIG.colors.primary }}>
                CATÁLOGO
              </span>
            </div>
            <h2 className="text-6xl font-bold">{SITE_CONFIG.sections.showcase.display}</h2>
          </div>

          {/* Carousel Container */}
          <div className="relative group">
            {/* Left Arrow */}
            {canScrollLeft && (
              <button
                onClick={() => scroll("left")}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/60 hover:bg-black p-3 rounded-full transition-all opacity-0 group-hover:opacity-100"
                style={{ color: SITE_CONFIG.colors.primary }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Carousel */}
            <div
              ref={carouselRef}
              className="flex gap-8 overflow-x-auto scroll-smooth pb-4 snap-x snap-mandatory"
              style={{ scrollBehavior: "smooth", scrollPaddingLeft: "0" }}
            >
              {SITE_CONFIG.sections.showcase.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex-shrink-0 w-80 snap-center"
                >
                  <Card className="bg-gray-900 border-gray-800 overflow-hidden hover:border-orange-600 transition-all duration-300 group/card h-full flex flex-col">
                    {/* Product Image */}
                    <div className="relative h-64 overflow-hidden bg-gray-800">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-500"
                      />
                    </div>
                    {/* Product Info */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-xl mb-3 line-clamp-2">{item.name}</h3>
                        <p className="text-sm text-gray-400 mb-4 line-clamp-2">{item.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
                        <span className="text-2xl font-bold" style={{ color: SITE_CONFIG.colors.accent }}>
                          {item.price}
                        </span>
                        <Button
                          size="sm"
                          className="bg-orange-600 hover:bg-orange-700 rounded-full w-10 h-10 p-0 flex items-center justify-center"
                        >
                          +
                        </Button>
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>

            {/* Right Arrow */}
            {canScrollRight && (
              <button
                onClick={() => scroll("right")}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/60 hover:bg-black p-3 rounded-full transition-all opacity-0 group-hover:opacity-100"
                style={{ color: SITE_CONFIG.colors.primary }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        className="w-full py-24 px-6"
        style={{ background: SITE_CONFIG.colors.gradientTrust }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-16">{SITE_CONFIG.sections.testimonials.display}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SITE_CONFIG.sections.testimonials.items.map((testimonial, idx) => (
              <Card key={idx} className="bg-white/10 border-white/20 p-8 backdrop-blur-sm">
                <p className="text-lg text-gray-100 italic leading-relaxed">"{testimonial}"</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section
        className="w-full py-24 px-6"
        style={{ background: SITE_CONFIG.colors.gradientHero }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-12">{SITE_CONFIG.sections.map.display}</h2>
          <div className="flex items-start gap-6">
            <MapPin className="w-8 h-8 flex-shrink-0 mt-1" />
            <div>
              <p className="text-xl font-semibold mb-4">{SITE_CONFIG.sections.map.address}</p>
              <a href="#" className="text-sm underline hover:text-gray-200 transition-colors">
                Como Chegar
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full bg-black py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-16">{SITE_CONFIG.name}</h2>
          <div>
            <h3 className="text-3xl font-bold mb-10">{SITE_CONFIG.sections.features.display}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SITE_CONFIG.sections.features.items.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <span
                    className="text-2xl font-bold flex-shrink-0 mt-1"
                    style={{ color: SITE_CONFIG.colors.primary }}
                  >
                    ✓
                  </span>
                  <span className="text-lg leading-relaxed">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        className="w-full py-24 px-6"
        style={{ background: SITE_CONFIG.colors.gradientHero }}
      >
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl font-bold mb-12">{SITE_CONFIG.sections.contact.display}</h2>
          <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
            <Button
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 px-10 py-7 text-lg rounded-full font-semibold"
              onClick={() => window.open("tel:+555133334444")}
            >
              <Phone className="mr-3 w-5 h-5" />
              {SITE_CONFIG.sections.contact.cta}
            </Button>
            <Button
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 px-10 py-7 text-lg rounded-full font-semibold"
              onClick={() => navigate("/catalog")}
            >
              Pedir Delivery
              <ChevronRight className="ml-3 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-black py-8 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto text-center text-gray-500 text-sm">
          <p>© 2026 {SITE_CONFIG.name}. Todos os direitos reservados.</p>
          <p className="mt-3">Powered by InfinitePay</p>
        </div>
      </footer>
    </div>
  );
}
