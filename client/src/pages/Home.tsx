import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronRight, Clock, Truck, Shield, MapPin, Phone } from "lucide-react";
import { trpc } from "@/lib/trpc";

const COLORS = {
  primary: "#D32F2F",
  primaryLight: "#FF6659",
  secondary: "#5D4037",
  accent: "#FFC107",
  gradientHero: "linear-gradient(135deg, rgba(211,47,47,0.95) 0%, rgba(93,64,55,1) 100%)",
  gradientFeatures: "linear-gradient(135deg, rgba(45,45,45,0.95) 0%, rgba(33,33,33,1) 100%)",
  gradientPrice: "linear-gradient(135deg, rgba(93,64,55,0.95) 0%, rgba(62,39,35,1) 100%)",
  gradientTrust: "linear-gradient(135deg, rgba(211,47,47,0.9) 0%, rgba(93,64,55,1) 100%)",
};

const SITE_DATA = {
  intro: {
    display: "Era do Xis",
    subtitle: "Burger artesanal & rápido",
    badge: "Entrega rápida em ",
    body: "Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.",
    cta: "Pedir Delivery",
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
  showcase: {
    display: "Nossos Favoritos",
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
};

export default function Home() {
  const [, navigate] = useLocation();
  const { data: products = [] } = trpc.products.list.useQuery();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur border-b border-orange-900">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold">
            <span style={{ color: COLORS.primary }}>Era</span> do Xis
          </div>
          <div className="flex gap-4">
            <Button
              variant="ghost"
              className="text-white hover:text-orange-400"
              onClick={() => navigate("/catalog")}
            >
              Cardápio
            </Button>
            <Button
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => navigate("/catalog")}
            >
              Pedir Agora
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        className="relative h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: `${COLORS.gradientHero}, url('https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 text-center max-w-2xl mx-auto px-4">
          <div
            className="inline-block px-4 py-2 rounded-full mb-6 text-sm font-semibold"
            style={{ backgroundColor: COLORS.accent, color: "#000" }}
          >
            {SITE_DATA.intro.badge}30 minutos
          </div>
          <h1 className="text-6xl font-bold mb-4">{SITE_DATA.intro.display}</h1>
          <p className="text-2xl text-gray-200 mb-2">{SITE_DATA.intro.subtitle}</p>
          <p className="text-lg text-gray-300 mb-8">{SITE_DATA.intro.body}</p>
          <Button
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-6 text-lg"
            onClick={() => navigate("/catalog")}
          >
            {SITE_DATA.intro.cta}
            <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section
        className="py-20 px-4"
        style={{ background: COLORS.gradientFeatures }}
      >
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">{SITE_DATA.features.display}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SITE_DATA.features.items.map((item, idx) => (
              <Card
                key={idx}
                className="bg-gray-800 border-gray-700 p-6 hover:border-orange-500 transition-colors"
              >
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: COLORS.primary }}
                >
                  <span className="text-2xl">✓</span>
                </div>
                <p className="text-lg text-gray-100">{item}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section className="py-20 px-4 bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">{SITE_DATA.showcase.display}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SITE_DATA.showcase.items.map((item, idx) => (
              <Card key={idx} className="bg-gray-800 border-gray-700 overflow-hidden hover:shadow-xl transition-shadow">
                <div className="h-48 overflow-hidden bg-gray-700">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover hover:scale-110 transition-transform"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold" style={{ color: COLORS.accent }}>
                      {item.price}
                    </span>
                    <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                      +
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4" style={{ background: COLORS.gradientTrust }}>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">{SITE_DATA.testimonials.display}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SITE_DATA.testimonials.items.map((testimonial, idx) => (
              <Card key={idx} className="bg-white/10 border-white/20 p-6 backdrop-blur">
                <p className="text-lg text-gray-100 italic">"{testimonial}"</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-20 px-4 bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">{SITE_DATA.map.display}</h2>
          <div className="bg-gray-800 rounded-lg overflow-hidden h-96 flex items-center justify-center border border-gray-700">
            <div className="text-center">
              <MapPin className="w-16 h-16 mx-auto mb-4" style={{ color: COLORS.primary }} />
              <p className="text-xl font-semibold">{SITE_DATA.map.address}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        className="py-20 px-4"
        style={{ background: COLORS.gradientHero }}
      >
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-8">{SITE_DATA.contact.display}</h2>
          <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
            <Button
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-6 text-lg"
              onClick={() => window.open("tel:+555133334444")}
            >
              <Phone className="mr-2 w-5 h-5" />
              Chamar
            </Button>
            <Button
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 px-8 py-6 text-lg"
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
        <div className="max-w-6xl mx-auto text-center text-gray-400">
          <p>© 2026 Era do Xis. Todos os direitos reservados.</p>
          <p className="mt-2">Powered by InfinitePay</p>
        </div>
      </footer>
    </div>
  );
}
