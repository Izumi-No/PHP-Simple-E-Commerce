"use client";

import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { StorefrontShowcase } from "@/components/marketplace/storefront-showcase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HashLink } from "@/components/ui/hash-link";
import { Rating } from "@/components/ui/rating";
import { useCollectables } from "@/hooks/use-collectables";
import { useRecentImpressions } from "@/hooks/use-impressions";
import { useShops } from "@/hooks/use-shops";
import {
  Heart,
  Sparkles,
  Truck,
  Shield,
  Star,
  Crown,
  Gift,
  RotateCcw,
  Package,
  Music,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: Heart,
    title: "Feito à mão com amor",
    description:
      "Cada colecionável é criado por artistas independentes, pintado à mão e embalado com carinho. Nada de fábrica — só peças únicas com alma.",
    color: "primary",
  },
  {
    icon: Gift,
    title: "Experiência unboxing mágica",
    description:
      "Receba sua caixa decorada com laço de cetim, cartão de gratidão escrito à mão e um adesivo surpresa exclusivo. Abrir é um presente em si.",
    color: "secondary",
  },
  {
    icon: Shield,
    title: "Compra 100% protegida",
    description:
      "Pagamento seguro, garantia de autenticidade, devolução fácil em 7 dias e suporte humano que responde em até 24h. Sua tranquilidade é prioridade.",
    color: "accent",
  },
  {
    icon: Truck,
    title: "Frete grátis acima de R$ 199",
    description:
      "Envio para todo o Brasil com rastreio. Embalagem reforçada e discreta para seus colecionáveis chegarem perfeitos. A gente cuida do caminho.",
    color: "primary",
  },
  {
    icon: RotateCcw,
    title: "Troca garantida sem estresse",
    description:
      "Não era o que imaginava? A gente resolve. Troca ou devolução simples, sem burocracia, com etiqueta de retorno por nossa conta.",
    color: "secondary",
  },
  {
    icon: Sparkles,
    title: "Edições limitadas exclusivas",
    description:
      "Acesso antecipado a drops numerados, colaborações especiais e peças que não voltam ao estoque. Seja a primeira a garantir o seu.",
    color: "accent",
  },
];

const policies = [
  { value: "R$ 199", label: "frete grátis a partir de" },
  { value: "7 dias", label: "para trocar sem estresse" },
];

const categories = [
  {
    icon: Crown,
    label: "Edição Limitada",
    desc: "Peças numeradas e exclusivas",
    color: "primary",
    href: "/colecionaveis?categoria=limitada",
  },
  {
    icon: Package,
    label: "Plush & Pelúcias",
    desc: "Macio, fofo, abraçável",
    color: "secondary",
    href: "/colecionaveis?categoria=plush",
  },
  {
    icon: Music,
    label: "Art Toys",
    desc: "Design autoral colecionável",
    color: "accent",
    href: "/colecionaveis?categoria=art-toys",
  },
  {
    icon: Sparkles,
    label: "Acessórios",
    desc: "Chaveiros, pins, adesivos",
    color: "primary",
    href: "/colecionaveis?categoria=acessorios",
  },
];

const steps = [
  {
    step: "01",
    title: "Descubra",
    description: "Navegue pelas coleções e encontre peças que falam com seu coração.",
  },
  {
    step: "02",
    title: "Personalize",
    description: "Escolha variantes, condições e edições. Cada detalhe importa.",
  },
  {
    step: "03",
    title: "Receba com carinho",
    description: "Sua caixa chega decorada, com laço, cartão e surpresas dentro.",
  },
  {
    step: "04",
    title: "Colecione & Compartilhe",
    description: "Adicione à sua coleção, avalie e inspire outras colecionadoras.",
  },
];

// Quick navigation for landing page sections
const quickLinks = [
  { href: "#lojas", label: "Lojas" },
  { href: "#features", label: "Por que Doceiro" },
  { href: "#how-it-works", label: "Como funciona" },
  { href: "#categories", label: "Categorias" },
  { href: "#testimonials", label: "Depoimentos" },
];

export function LandingPage() {
  const { data: shops } = useShops();
  const { data: collectables } = useCollectables();
  const { data: recentImpressions = [] } = useRecentImpressions(3);
  const location = useLocation();

  // rola até a âncora quando a página abre com hash (ex.: /#lojas)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace(/^#/, "");
      const timer = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  const stats = [
    {
      value: shops ? String(shops.length) : "—",
      label:
        shops?.length === 1
          ? "loja com vitrine aberta"
          : "lojas com vitrine aberta",
    },
    {
      value: collectables ? String(collectables.length) : "—",
      label:
        collectables?.length === 1
          ? "colecionável para descobrir"
          : "colecionáveis para descobrir",
    },
    ...policies,
  ];

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Quick navigation bar - replaces the custom header's anchor links */}
      <nav
        className="hidden lg:flex items-center justify-center gap-8 py-3 bg-background/50 border-b border-border/30 sticky top-16 z-40 backdrop-blur-sm"
        aria-label="Navegação rápida da página"
      >
        {quickLinks.map((link) => (
          <HashLink
            key={link.href}
            to={link.href}
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full"
          >
            {link.label}
          </HashLink>
        ))}
      </nav>

      <main>
        {/* Hero Section */}
        <section
          className="relative min-h-screen flex items-center justify-center pt-4 lg:pt-8 overflow-hidden"
          aria-labelledby="hero-heading"
        >
          {/* Background decorative elements */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-secondary/5 blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
            {/* Floating sparkles */}
            <div className="absolute top-20 left-10 w-3 h-3 rounded-full bg-primary/20 animate-pulse" style={{ animationDelay: "0s" }} />
            <div className="absolute top-32 right-20 w-2 h-2 rounded-full bg-secondary/30 animate-pulse" style={{ animationDelay: "0.5s" }} />
            <div className="absolute bottom-40 left-15 w-2.5 h-2.5 rounded-full bg-accent/30 animate-pulse" style={{ animationDelay: "1s" }} />
            <div className="absolute bottom-20 right-15 w-3 h-3 rounded-full bg-primary/15 animate-pulse" style={{ animationDelay: "1.5s" }} />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-5xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 animate-fade-slide-up" style={{ animationDelay: "100ms" }}>
                <Star className="h-4 w-4" aria-hidden="true" />
                <span>
                  {shops && collectables
                    ? `${shops.length} ${shops.length === 1 ? "loja" : "lojas"} • ${collectables.length} ${collectables.length === 1 ? "colecionável" : "colecionáveis"}`
                    : "Vitrines abertas • peças únicas"}
                </span>
              </div>

              {/* Main Headline */}
              <h1
                id="hero-heading"
                className="font-display italic text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-semibold text-foreground leading-tight mb-6 animate-fade-slide-up"
                style={{ animationDelay: "200ms" }}
              >
                Colecionáveis feitos com
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10 bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                    carinho artesanal
                  </span>
                  <span className="absolute -bottom-2 left-0 right-0 h-2 bg-primary/20 rounded-full -z-10" aria-hidden="true" />
                </span>
                <span className="text-primary"> ✿</span>
              </h1>

              {/* Subheadline */}
              <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-slide-up" style={{ animationDelay: "300ms" }}>
                Peças únicas, pintadas à mão, enviadas em embalagem-presente com laço,
                <br />cartão de gratidão e adesivo surpresa. Frete grátis acima de R$ 199.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-slide-up" style={{ animationDelay: "400ms" }}>
                <HashLink to="#lojas" className="btn-base btn-lg btn-primary w-full sm:w-auto group">
                  Explorar as lojas
                  <Sparkles className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </HashLink>
                <Link to="/wishlist" className="btn-base btn-lg btn-outline w-full sm:w-auto">
                  <Heart className="h-5 w-5 mr-2" aria-hidden="true" />
                  Criar minha wishlist 💌
                </Link>
              </div>

              {/* Trust indicators */}
              <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground animate-fade-slide-up" style={{ animationDelay: "500ms" }}>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Compra 100% segura</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-secondary" aria-hidden="true" />
                  <span>Troca grátis em 7 dias</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Embalagem-presente sempre</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <span>Frete grátis +R$ 199</span>
                </div>
              </div>
            </div>

            {/* Hero illustration / visual */}
            <div className="mt-16 relative animate-fade-slide-up" style={{ animationDelay: "600ms" }}>
              <div className="aspect-square max-w-md mx-auto relative">
                {/* Floating cards with product types */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-card border border-border/50 rounded-2xl p-4 shadow-lg animate-prize-pop" style={{ animationDelay: "700ms" }}>
                  <div className="flex flex-col items-center gap-2 h-full">
                    <Crown className="h-10 w-10 text-primary" />
                    <span className="text-xs font-medium text-center">Edição Limitada</span>
                  </div>
                </div>
                <div className="absolute top-1/2 right-0 -translate-y-1/2 w-32 h-32 bg-card border border-border/50 rounded-2xl p-4 shadow-lg animate-prize-pop" style={{ animationDelay: "800ms" }}>
                  <div className="flex flex-col items-center gap-2 h-full">
                    <Music className="h-10 w-10 text-secondary" />
                    <span className="text-xs font-medium text-center">Caixa Musical</span>
                  </div>
                </div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-card border border-border/50 rounded-2xl p-4 shadow-lg animate-prize-pop" style={{ animationDelay: "900ms" }}>
                  <div className="flex flex-col items-center gap-2 h-full">
                    <Gift className="h-10 w-10 text-primary" />
                    <span className="text-xs font-medium text-center">Presente Perfeito</span>
                  </div>
                </div>
                <div className="absolute top-1/2 left-0 -translate-y-1/2 w-32 h-32 bg-card border border-border/50 rounded-2xl p-4 shadow-lg animate-prize-pop" style={{ animationDelay: "1000ms" }}>
                  <div className="flex flex-col items-center gap-2 h-full">
                    <Sparkles className="h-10 w-10 text-accent" />
                    <span className="text-xs font-medium text-center">Surpresa Inside</span>
                  </div>
                </div>

                {/* Center piece */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-48 h-48 lg:w-64 lg:h-64">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 blur-xl animate-pulse" />
                    <div className="relative w-full h-full rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 border-2 border-primary/20 flex items-center justify-center">
                      <Crown className="h-24 w-24 lg:h-32 lg:w-32 text-primary/30" aria-hidden="true" />
                      <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium animate-pulse-badge">
                        Coleção Ativa
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce" aria-hidden="true">
              <svg className="w-6 h-6 text-muted-foreground/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </section>

        <StorefrontShowcase />

        {/* Stats Bar */}
        <section
          id="stats"
          className="py-16 bg-gradient-to-r from-primary/5 via-background to-secondary/5 border-y border-border/30"
          aria-label="Estatísticas"
        >
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="py-20 lg:py-28"
          aria-labelledby="features-heading"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center mb-16 animate-fade-slide-up">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Por que colecionadoras escolhem o Doceiro
              </span>
              <h2
                id="features-heading"
                className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-4"
              >
                Cada detalhe pensado
                <br />
                <span className="text-primary">para você</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Não somos apenas um marketplace. Somos uma comunidade de apaixonadas
                que acredita que colecionar é um ato de amor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <Card key={i} className="card-base overflow-hidden group animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="h-6 w-6" style={{ color: `var(--${feature.color})` }} aria-hidden="true" />
                    </div>
                    <h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="py-20 lg:py-28 bg-gradient-to-b from-background to-muted/30"
          aria-labelledby="how-heading"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center mb-16 animate-fade-slide-up">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                <Gift className="h-3 w-3" aria-hidden="true" />
                Como funciona
              </span>
              <h2
                id="how-heading"
                className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-4"
              >
                Do clique à caixa
                <br />
                <span className="text-secondary">na sua porta</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Simples, rápido e cheio de surpresas em cada etapa.
              </p>
            </div>

            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {steps.map((step, i) => (
                  <div key={i} className="relative animate-fade-slide-up" style={{ animationDelay: `${i * 150}ms` }}>
                    {/* Connecting line */}
                    {i < steps.length - 1 && (
                      <div className="hidden lg:block absolute top-10 left-full w-full h-[2px] bg-gradient-to-r from-primary/30 to-transparent z-0" />
                    )}

                    <div className="relative z-10 text-center">
                      {/* Step number */}
                      <div className="inline-flex items-center justify-center w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-gradient-to-br from-primary to-secondary text-primary-foreground font-display italic font-bold text-2xl lg:text-3xl mb-6 shadow-lg relative overflow-hidden group">
                        {step.step}
                        <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>

                      <h3 className="font-display italic text-xl font-semibold text-foreground mb-3">
                        {step.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Categories Showcase */}
        <section
          id="categories"
          className="py-20 lg:py-28"
          aria-labelledby="categories-heading"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center mb-12 animate-fade-slide-up">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                <Package className="h-3 w-3" aria-hidden="true" />
                Categorias que você vai amar
              </span>
              <h2
                id="categories-heading"
                className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-4"
              >
                Um mundo de
                <br />
                <span className="text-accent">fofura</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
              {categories.map((cat, i) => (
                <Link
                  key={i}
                  to={cat.href}
                  className="card-base p-6 group hover:shadow-hover transition-all duration-300 animate-fade-slide-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--primary)]/20 to-[var(--secondary)]/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300">
                    <cat.icon className="h-7 w-7" style={{ color: `var(--${cat.color})` }} aria-hidden="true" />
                  </div>
                  <h3 className="font-display italic text-lg font-semibold text-foreground mb-1">
                    {cat.label}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">{cat.desc}</p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-gap">
                    Ver coleção
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section
          id="testimonials"
          className="py-20 lg:py-28 bg-gradient-to-r from-primary/5 via-background to-secondary/5"
          aria-labelledby="testimonials-heading"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center mb-16 animate-fade-slide-up">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
                <Star className="h-3 w-3" aria-hidden="true" />
                O que dizem nossas colecionadoras
              </span>
              <h2
                id="testimonials-heading"
                className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-4"
              >
                Amor em
                <br />
                <span className="text-primary">cada avaliação</span>
              </h2>
            </div>

            {recentImpressions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {recentImpressions.map((impression, i) => (
                  <Card key={impression.id} className="card-base p-6 animate-fade-slide-up" style={{ animationDelay: `${i * 150}ms` }}>
                    <div className="mb-4">
                      <Rating value={impression.rating} size="md" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                      {impression.content
                        ? `"${impression.content}"`
                        : `Avaliou com ${impression.rating} estrela${impression.rating !== 1 ? "s" : ""}.`}
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center font-medium text-sm text-primary">
                        {impression.reviewerNickname.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">
                          @{impression.reviewerNickname}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {impression.collectableName
                            ? `sobre ${impression.collectableName}`
                            : "impressão verificada"}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="card-base max-w-xl mx-auto p-8 text-center">
                <Star className="mx-auto mb-4 h-10 w-10 text-muted-foreground/30" aria-hidden="true" />
                <h3 className="font-display italic text-xl font-semibold text-foreground mb-2">
                  As primeiras impressões estão chegando
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Compre uma peça e compartilhe sua experiência com a comunidade.
                </p>
                <Button asChild>
                  <Link to="/colecionaveis">Explorar colecionáveis</Link>
                </Button>
              </Card>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 lg:py-28" aria-labelledby="cta-heading">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-background to-secondary/20 border border-primary/20 p-10 lg:p-16 animate-fade-slide-up">
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
                  <Crown className="h-4 w-4" aria-hidden="true" />
                  Quer vender seus colecionáveis?
                </div>
                <h2
                  id="cta-heading"
                  className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-4"
                >
                  Abra sua loja no
                  <br />
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Doceiro
                  </span>
                </h2>
                <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
                  Sem taxa de adesão, comissão justa e ferramentas feitas para colecionadoras.
                  Sua paixão vira negócio em minutos.
                </p>
                <Link to="/cadastro" className="btn-base btn-lg btn-primary inline-flex">
                  <Crown className="h-5 w-5 mr-2" aria-hidden="true" />
                  Criar minha loja grátis
                </Link>
              </div>

              {/* Decorative elements */}
              <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div className="absolute top-4 right-4 w-20 h-20 bg-primary/5 rounded-full blur-xl" />
                <div className="absolute bottom-4 left-4 w-24 h-24 bg-secondary/5 rounded-full blur-xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-accent/5 rounded-full blur-xl" />
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section
          id="newsletter"
          className="py-20 lg:py-28 bg-gradient-to-r from-primary/10 via-background to-secondary/10"
          aria-labelledby="newsletter-heading"
        >
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center animate-fade-slide-up">
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" aria-hidden="true" />
              <h2
                id="newsletter-heading"
                className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-semibold text-foreground mb-3"
              >
                Quer receber novidades? 💌
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto text-lg">
                Seja a primeira a saber dos restocks, coleções exclusivas e promoções especiais.
                Sem spam, só carinho na sua caixa de entrada.
              </p>
              <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="seu@email.com"
                  className="input-field flex-1"
                  aria-label="Email para newsletter"
                  required
                />
                <Button type="submit" size="lg" className="btn-base btn-lg btn-primary">
                  Inscrever-me ✨
                </Button>
              </form>
              <p className="mt-4 text-xs text-muted-foreground">
                Ao se inscrever, você concorda com nossa
                <a href="/privacidade" className="underline underline-offset-2 hover:text-primary transition-colors">
                  Política de Privacidade
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}