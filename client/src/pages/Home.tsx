import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronRight, MapPin, Phone, Star } from "lucide-react";

// Configuração exata do site baseada no JSON da InfinitePay
const SITE_CONFIG = {
  name: "Era do Xis",
  subtitle: "Burger artesanal & rápido",
  industry: "Restaurante Fast Food",
  location: "CAVALHADA - PORTO ALEGRE, RS",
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
  showcase: [
    {
      name: "Smash Burger Artesanal",
      price: "R$ 32",
      description: "Hambúrguer smash de 180g com queijo cheddar derretido, pão brioche maçaricado e molho especial da casa",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p0.png",
    },
    {
      name: "Combo Família (4 pessoas)",
      price: "R$ 89",
      description: "2 smash burgers, 2 porções grandes de batatas rústicas e 4 refrigerantes",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p1.png",
    },
    {
      name: "Milkshake Ovomaltine",
      price: "R$ 24",
      description: "Milkshake cremoso de baunilha com calda de ovomaltine, whipped cream e raspas de chocolate belga",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p2.png",
    },
    {
      name: "Batatas Rústicas Premium",
      price: "R$ 28",
      description: "Porção grande de batatas rústicas com cheddar cremoso e bacon crocante",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p3.png",
    },
  ],
  features: [
    "Delivery em até 30 minutos",
    "Ingredientes frescos todos os dias",
    "Ambiente climatizado e acolhedor",
    "Drive-thru rápido e eficiente",
    "Carne 100% bovina selecionada",
    "Wi-Fi gratuito e espaço kids",
  ],
  testimonials: [
    "O smash burger é simplesmente o melhor da cidade! Carne suculenta, pão macio e cheddar derretido na medida certa. — Carlos M.",
    "Peço delivery toda semana. Chega quentinho, embalagem impecável e nunca passam de 25 minutos. Serviço sensacional! — Fernanda L.",
    "O milkshake de ovomaltine tem uma cremosidade surreal. Meus filhos adoram e eu sou viciado nas batatas rústicas com bacon. — Ricardo S.",
  ],
};

export default function Home() {
  const [, navigate] = useLocation();

  return (
    <div className="w-full bg-black text-white">
      {/* Hero Section */}
      <section
        className="relative w-full min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-hidden"
        style={{
          backgroundImage: `url('${SITE_CONFIG.backgroundImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        {/* Overlay com gradiente exato */}
        <div
          className="absolute inset-0"
          style={{
            background: SITE_CONFIG.colors.gradientHero,
          }}
        />

        {/* Conteúdo do Hero */}
        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
          {/* Badge */}
          <div
            className="inline-block px-6 py-2 rounded-full font-semibold text-sm"
            style={{
              backgroundColor: SITE_CONFIG.colors.accent,
              color: "#000",
            }}
          >
            {SITE_CONFIG.showcase[0]?.name ? "Entrega rápida em 30 minutos" : "Entrega rápida em"}
          </div>

          {/* Título */}
          <h1 className="text-6xl md:text-7xl font-bold tracking-tight">
            {SITE_CONFIG.name}
          </h1>

          {/* Subtítulo */}
          <p className="text-2xl md:text-3xl font-light opacity-90">
            {SITE_CONFIG.subtitle}
          </p>

          {/* Descrição */}
          <p className="text-lg opacity-80 max-w-2xl mx-auto leading-relaxed">
            Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.
          </p>

          {/* CTA Button */}
          <Button
            onClick={() => navigate("/catalog")}
            className="mt-8 px-8 py-3 text-lg font-semibold rounded-full"
            style={{
              backgroundColor: SITE_CONFIG.colors.primaryLight,
              color: "white",
            }}
          >
            Pedir Delivery
            <ChevronRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Payment Security Section */}
      <section className="w-full bg-black py-12 px-6 border-b border-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div
              className="w-5 h-5 rounded-full"
              style={{ backgroundColor: SITE_CONFIG.colors.primary }}
            />
            <h3 className="text-xs font-bold tracking-widest">PAGAMENTO SEGURO</h3>
          </div>

          {/* Bandeiras em Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-center">
            {["Mastercard", "Elo", "American Express", "Visa"].map((card) => (
              <div key={card} className="text-center text-gray-400 font-semibold text-sm">
                {card}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section className="w-full bg-black py-24 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span
                className="text-xs font-bold tracking-widest"
                style={{ color: SITE_CONFIG.colors.primary }}
              >
                CATÁLOGO
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Nossos Favoritos</h2>
            <p className="text-gray-400">Cardápio</p>
          </div>

          {/* Grid de Produtos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SITE_CONFIG.showcase.map((product) => (
              <Card
                key={product.name}
                className="bg-gray-900 border-gray-800 overflow-hidden hover:border-gray-700 transition-all duration-300"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-800">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <h3 className="font-bold text-lg">{product.name}</h3>
                  <p className="text-sm text-gray-400 line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between pt-2">
                    <span
                      className="text-xl font-bold"
                      style={{ color: SITE_CONFIG.colors.accent }}
                    >
                      {product.price}
                    </span>
                    <Button
                      size="sm"
                      className="rounded-full"
                      style={{
                        backgroundColor: SITE_CONFIG.colors.primary,
                        color: "white",
                      }}
                      onClick={() => navigate("/catalog")}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        className="w-full py-24 px-6"
        style={{
          background: SITE_CONFIG.colors.gradientFeatures,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-16 text-center">Nosso Diferencial</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SITE_CONFIG.features.map((feature, index) => (
              <div key={index} className="flex gap-4">
                <div
                  className="w-6 h-6 rounded-full flex-shrink-0 mt-1"
                  style={{ backgroundColor: SITE_CONFIG.colors.primary }}
                />
                <p className="text-lg">{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="w-full bg-black py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-16 text-center">Quem Ama</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SITE_CONFIG.testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-gray-900 border-gray-800 p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4"
                      style={{ color: SITE_CONFIG.colors.accent }}
                      fill={SITE_CONFIG.colors.accent}
                    />
                  ))}
                </div>
                <p className="text-gray-300 italic">{testimonial}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section
        className="w-full py-24 px-6"
        style={{
          background: SITE_CONFIG.colors.gradientPrice,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold mb-8 text-center">Localização</h2>

          <div className="flex items-center justify-center gap-3">
            <MapPin className="w-6 h-6" style={{ color: SITE_CONFIG.colors.accent }} />
            <p className="text-xl">{SITE_CONFIG.location}</p>
          </div>

          <div className="mt-8 text-center">
            <Button
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-black"
            >
              Como Chegar
            </Button>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="w-full bg-black py-24 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h2 className="text-4xl md:text-5xl font-bold">Entre em Contato</h2>

          <Button
            className="px-8 py-3 text-lg font-semibold rounded-full"
            style={{
              backgroundColor: SITE_CONFIG.colors.primary,
              color: "white",
            }}
          >
            <Phone className="mr-2 w-5 h-5" />
            Chamar
          </Button>

          <p className="text-gray-500 text-sm mt-12">
            © 2026 {SITE_CONFIG.name}. Todos os direitos reservados.
          </p>
        </div>
      </section>
    </div>
  );
}
