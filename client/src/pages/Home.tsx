import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronRight, ChevronLeft, MapPin, Phone, Shield } from "lucide-react";
import { useState, useRef } from "react";

const COLORS = {
  primary: "#D32F2F",
  primaryLight: "#FF6659",
  secondary: "#5D4037",
  accent: "#FFC107",
};

const SITE_DATA = {
  name: "Era do Xis",
  subtitle: "Burger artesanal & rápido",
  address: "CAVALHADA - PORTO ALEGRE, RS",
  backgroundImage: "https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg",
  features: [
    "Delivery em até 30 minutos",
    "Ingredientes frescos todos os dias",
    "Ambiente climatizado e acolhedor",
    "Drive-thru rápido e eficiente",
    "Carne 100% bovina selecionada",
    "Wi-Fi gratuito e espaço kids",
  ],
  showcase: [
    {
      name: "Batatas Rústicas Premium",
      price: "R$ 28,00",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p3.png",
    },
    {
      name: "Combo Família (4 pessoas)",
      price: "R$ 89,00",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p1.png",
    },
    {
      name: "Milkshake Ovomaltine",
      price: "R$ 24,00",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p2.png",
    },
    {
      name: "Smash Burger Artesanal",
      price: "R$ 32,00",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p0.png",
    },
  ],
};

export default function Home() {
  const [, navigate] = useLocation();
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const scroll = (direction: "left" | "right") => {
    if (carouselRef.current) {
      const scrollAmount = 400;
      const newScroll = direction === "left" 
        ? carouselRef.current.scrollLeft - scrollAmount
        : carouselRef.current.scrollLeft + scrollAmount;
      
      carouselRef.current.scrollTo({ left: newScroll, behavior: "smooth" });
      
      setTimeout(() => {
        if (carouselRef.current) {
          setCanScrollLeft(carouselRef.current.scrollLeft > 0);
          setCanScrollRight(
            carouselRef.current.scrollLeft < 
            carouselRef.current.scrollWidth - carouselRef.current.clientWidth - 10
          );
        }
      }, 300);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section
        className="relative h-screen flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(211,47,47,0.7) 0%, rgba(93,64,55,0.8) 100%), url('${SITE_DATA.backgroundImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur px-4 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <h1 className="text-2xl font-bold">{SITE_DATA.name}</h1>
            <Button
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => navigate("/catalog")}
            >
              Pedir Delivery
            </Button>
          </div>
        </div>

        <div className="relative z-10 text-center max-w-2xl mx-auto px-4">
          <h2 className="text-6xl font-bold mb-4">{SITE_DATA.name}</h2>
          <p className="text-2xl text-gray-200 mb-2">{SITE_DATA.subtitle}</p>
          <p className="text-lg text-gray-300 mb-8">
            Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.
          </p>
          <Button
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-6 text-lg rounded-full"
            onClick={() => navigate("/catalog")}
          >
            Pedir Delivery
            <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Payment Security Section */}
      <section className="bg-black py-12 px-4 border-b border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-8">
            <Shield className="w-5 h-5" style={{ color: COLORS.primary }} />
            <h3 className="text-sm font-semibold tracking-wide">PAGAMENTO SEGURO</h3>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8">
            {["Visa", "Mastercard", "Elo", "Amex"].map((card) => (
              <div key={card} className="text-gray-400 font-semibold text-sm">
                {card}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section className="bg-black py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: COLORS.primary }}
              />
              <span className="text-sm font-semibold tracking-widest" style={{ color: COLORS.primary }}>
                CATÁLOGO
              </span>
            </div>
            <h2 className="text-5xl font-bold mb-2">Nosso Cardápio</h2>
          </div>

          {/* Carousel */}
          <div className="relative">
            {canScrollLeft && (
              <button
                onClick={() => scroll("left")}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 hover:bg-black p-3 rounded-full transition-colors"
                style={{ color: COLORS.primary }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto scroll-smooth pb-4"
              style={{ scrollBehavior: "smooth" }}
            >
              {SITE_DATA.showcase.map((item, idx) => (
                <Card
                  key={idx}
                  className="flex-shrink-0 w-80 bg-gray-900 border-gray-800 overflow-hidden hover:border-orange-600 transition-colors group"
                >
                  <div className="relative h-64 overflow-hidden bg-gray-800">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-bold text-xl mb-4">{item.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold" style={{ color: COLORS.accent }}>
                        {item.price}
                      </span>
                      <Button
                        size="sm"
                        className="bg-orange-600 hover:bg-orange-700 rounded-full w-10 h-10 p-0"
                      >
                        🛒
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {canScrollRight && (
              <button
                onClick={() => scroll("right")}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 hover:bg-black p-3 rounded-full transition-colors"
                style={{ color: COLORS.primary }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section
        className="py-20 px-4"
        style={{
          background: `linear-gradient(135deg, rgba(211,47,47,0.9) 0%, rgba(93,64,55,1) 100%)`,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-8">Localização</h2>
          <div className="flex items-center gap-4">
            <MapPin className="w-8 h-8 flex-shrink-0" />
            <div>
              <p className="text-lg font-semibold">{SITE_DATA.address}</p>
              <a href="#" className="text-sm underline mt-2 inline-block hover:text-gray-200">
                Como Chegar
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-black py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold mb-12">{SITE_DATA.name}</h2>
          <div>
            <h3 className="text-2xl font-bold mb-6">Nosso Diferencial</h3>
            <ul className="space-y-3">
              {SITE_DATA.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span style={{ color: COLORS.primary }} className="text-xl mt-1">
                    ✓
                  </span>
                  <span className="text-lg">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        className="py-20 px-4"
        style={{
          background: `linear-gradient(135deg, rgba(211,47,47,0.95) 0%, rgba(93,64,55,1) 100%)`,
        }}
      >
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8">Entre em Contato</h2>
          <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
            <Button
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-6 text-lg rounded-full"
              onClick={() => window.open("tel:+555133334444")}
            >
              <Phone className="mr-2 w-5 h-5" />
              Chamar
            </Button>
            <Button
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 px-8 py-6 text-lg rounded-full"
              onClick={() => navigate("/catalog")}
            >
              Pedir Delivery
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black py-8 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center text-gray-400 text-sm">
          <p>© 2026 {SITE_DATA.name}. Todos os direitos reservados.</p>
          <p className="mt-2">Powered by InfinitePay</p>
        </div>
      </footer>
    </div>
  );
}
