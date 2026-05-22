import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronRight, MapPin, Phone, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";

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
      name: "Batatas Rústicas Premium",
      price: "R$ 28,00",
      description: "Porção grande de batatas rústicas com cheddar cremoso e bacon crocante",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p3.png",
    },
    {
      name: "Combo Família (4 pessoas)",
      price: "R$ 89,00",
      description: "2 smash burgers, 2 porções grandes de batatas rústicas e 4 refrigerantes",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p1.png",
    },
    {
      name: "Milkshake Ovomaltine",
      price: "R$ 24,00",
      description: "Milkshake cremoso de baunilha com calda de ovomaltine, whipped cream e raspas de chocolate belga",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p2.png",
    },
    {
      name: "Smash Burger Artesanal",
      price: "R$ 32,00",
      description: "Hambúrguer smash de 180g com queijo cheddar derretido, pão brioche maçaricado e molho especial da casa",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p0.png",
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
};

const CardBrands = () => {
  const brands = [
    { name: "Visa", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/visa.svg" },
    { name: "Mastercard", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/mastercard.svg" },
    { name: "Elo", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/elo.svg" },
    { name: "Amex", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/amex.svg" },
  ];

  return (
    <div className="flex gap-12 animate-loop-scroll">
      {[...Array(6)].map((_, setIdx) =>
        brands.map((brand) => (
          <div key={`${setIdx}-${brand.name}`} className="flex-shrink-0 w-24 h-12 flex items-center justify-center">
            <img src={brand.src} alt={brand.name} className="h-8 object-contain opacity-60" />
          </div>
        ))
      )}
    </div>
  );
};

export default function Home() {
  const [, navigate] = useLocation();

  return (
    <div className="w-full bg-black text-white overflow-hidden">
      {/* Hero Section - Full Viewport */}
      <section
        className="relative w-full h-screen flex flex-col items-center justify-center px-6 overflow-hidden"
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
            Entrega rápida em
          </div>

          {/* Título */}
          <h1 className="text-7xl font-bold tracking-tight leading-tight">
            {SITE_CONFIG.name}
          </h1>

          {/* Subtítulo */}
          <p className="text-2xl font-light opacity-90">
            {SITE_CONFIG.subtitle}
          </p>

          {/* Descrição */}
          <p className="text-lg opacity-80 max-w-2xl mx-auto leading-relaxed">
            Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.
          </p>

          {/* CTA Button */}
          <Button
            onClick={() => navigate("/catalog")}
            className="mt-8 px-8 py-3 text-lg font-semibold rounded-full text-white border-0 hover:opacity-90 transition-opacity"
            style={{
              backgroundColor: "white",
              color: "#000",
            }}
          >
            Pedir Delivery
          </Button>
        </div>
      </section>

      {/* Payment Security Section - Carrossel de Bandeiras */}
      <section className="w-full bg-black py-12 px-6 border-b border-gray-900 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-sm font-bold tracking-widest mb-2">Pagamento Seguro</h3>
            <p className="text-sm text-gray-400">Aceitamos Visa, Mastercard, Elo, American Express</p>
          </div>

          {/* Carrossel Infinito */}
          <div className="w-full overflow-hidden">
            <style>{`
              @keyframes loop-scroll {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .animate-loop-scroll {
                animation: loop-scroll 20s linear infinite;
              }
            `}</style>
            <CardBrands />
          </div>
        </div>
      </section>

      {/* Showcase Section - Catálogo */}
      <section className="w-full bg-black py-24 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <span
              className="text-xs font-bold tracking-widest block mb-4"
              style={{ color: SITE_CONFIG.colors.primary }}
            >
              Catálogo
            </span>
            <h2 className="text-5xl font-bold mb-4">Nosso Cardápio</h2>
          </div>

          {/* Grid de Produtos - 4 colunas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SITE_CONFIG.showcase.map((product) => (
              <Card
                key={product.name}
                className="bg-transparent border-0 overflow-hidden group cursor-pointer"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-800 rounded-lg">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                      className="rounded-full text-white hover:opacity-90 transition-opacity"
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

      {/* Features Section - Nosso Diferencial */}
      <section
        className="w-full py-24 px-6"
        style={{
          background: SITE_CONFIG.colors.gradientFeatures,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-16 text-center">Nosso Diferencial</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SITE_CONFIG.features.map((feature, index) => (
              <div key={index} className="flex gap-4">
                <CheckCircle
                  className="w-6 h-6 flex-shrink-0 mt-1"
                  style={{ color: SITE_CONFIG.colors.primary }}
                />
                <p className="text-lg">{feature}</p>
              </div>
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
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h2 className="text-5xl font-bold">Localização</h2>

          <div className="flex items-center justify-center gap-3">
            <MapPin className="w-6 h-6" style={{ color: SITE_CONFIG.colors.accent }} />
            <p className="text-xl">{SITE_CONFIG.location}</p>
          </div>

          <Button
            variant="outline"
            className="border-white text-white hover:bg-white hover:text-black"
          >
            Como Chegar
          </Button>
        </div>
      </section>

      {/* Contact Section */}
      <section className="w-full bg-black py-24 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h2 className="text-5xl font-bold">Entre em Contato</h2>

          <Button
            className="px-8 py-3 text-lg font-semibold rounded-full text-white hover:opacity-90 transition-opacity"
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
