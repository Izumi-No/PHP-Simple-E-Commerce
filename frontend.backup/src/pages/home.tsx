"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { useCollectables } from "@/hooks/use-collectables";
import { useRecentImpressions } from "@/hooks/use-impressions";
import { useShops } from "@/hooks/use-shops";
import { CheckCircle, Heart, Package, Search, Sparkles, Truck, Users, Shield, Star, Tag } from "lucide-react";
import { Link } from "react-router-dom";

const buyerSteps = [
	{
		number: "01",
		title: "Explore coleções estruturadas",
		desc: "Navegue por conjuntos completos — Pokémon Base Set, Magic Alpha, One Piece OP-01 — com variantes, graus e tiragens como campos de verdade, não texto livre.",
		icon: Search,
	},
	{
		number: "02",
		title: "Filtre por variante, grau e condição",
		desc: "Encontre exatamente 'Charizard Holo 1ª Edição PSA 10' ou 'Pikachu Illustrator CGC 9.5'. Filtros nativos entendem graus (PSA, BGS, CGC), condição (NM, LP, MP) e impressão.",
		icon: Tag,
	},
	{
		number: "03",
		title: "Leia impressões da comunidade",
		desc: "Fotos reais, notas de centragem, relatórios de superfície, comparações lado a lado. Colecionadores validam autenticidade e condição antes de comprar.",
		icon: Star,
	},
	{
		number: "04",
		title: "Compre com confiança e acompanhe",
		desc: "Adicione à sua coleção pessoal, marque como 'tenho', 'quero', 'para troca'. Acompanhe valor de mercado por variante ao longo do tempo.",
		icon: Heart,
	},
];

const sellerSteps = [
	{
		number: "01",
		title: "Crie sua loja em minutos",
		desc: "Configure nome, banner, tags personalizadas. Sua vitrine herda a identidade Doceiro — embalagem-presente, laço, cartão de gratidão, adesivo surpresa em todo pedido.",
		icon: Package,
	},
	{
		number: "02",
		title: "Liste variantes, não produtos genéricos",
		desc: "Selecione a coleção e o colecionável; variantes (grau, impressão, condição) herdam metadados automaticamente. Sem retrabalho, sem campos 'descrição' pegatudo.",
		icon: Tag,
	},
	{
		number: "03",
		title: "Gerencie pedidos com clareza",
		desc: "Painel unificado: pedidos novos, embalagem, enviados, entregues. Impressão de etiquetas, rastreio, comunicação com comprador — tudo no mesmo fluxo.",
		icon: Truck,
	},
	{
		number: "04",
		title: "Construa reputação de especialista",
		desc: "Impressões dos seus itens viram prova social. Colecionadores confiam em vendedores que documentam centragem, superfície, bordas — não só fotos de stock.",
		icon: Shield,
	},
];

const valueProps = [
	{
		icon: Sparkles,
		title: "Dados estruturados, não texto livre",
		desc: "Variantes, graus, tiragens e pertinência a coleções são campos de primeira classe. Filtros que marketplace genérico não consegue replicar.",
	},
	{
		icon: Shield,
		title: "Confiança via transparência",
		desc: "Impressões da comunidade — fotos reais, notas de condição, relatórios de autenticidade — visíveis, filtráveis e atribuíveis a quem escreveu.",
	},
	{
		icon: Users,
		title: "Navegação por coleção, não catálogo",
		desc: "Colecionadores pensam em conjuntos. A UI reflete conclusão de set, galerias de variantes e checklists — não grade infinita de produtos soltos.",
	},
	{
		icon: Heart,
		title: "Feito para quem coleciona de verdade",
		desc: "Rastreamento de valor por variante, listas pessoais (tenho/quero/troca), alertas de restock por grau. Ferramentas que respeitam o hobby.",
	},
];

export function HomePage() {
	const { data: shops = [] } = useShops();
	const { data: collectables = [] } = useCollectables();
	const { data: recentImpressions = [] } = useRecentImpressions(3);

	const totalVariants = collectables.reduce(
		(sum, collectable) => sum + collectable.variantsCount,
		0,
	);

	return (
		<div className="min-h-screen bg-background">
			{/* Hero Section */}
			<section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-16 lg:py-28">
				<div className="container mx-auto px-4">
					<div className="max-w-4xl mx-auto text-center">
						{/* Kicker */}
						<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6 animate-fade-slide-up">
							<Sparkles className="h-4 w-4" aria-hidden="true" />
							<span>O único marketplace onde identidade de colecionável é dado estruturado</span>
						</div>

						{/* Headline */}
						<h1 className="font-display italic text-4xl lg:text-6xl xl:text-7xl font-semibold text-foreground mb-6 animate-fade-slide-up" style={{ animationDelay: "100ms" }}>
							Colecionáveis com
							<span className="text-primary"> identidade </span>
							<br />
							<span className="text-foreground">estruturada</span>
							<span className="text-primary"> ✿</span>
						</h1>

						{/* Subheadline */}
						<p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-slide-up" style={{ animationDelay: "200ms" }}>
							Variantes, graus, tiragens e coleções como campos de verdade — não texto livre.
							Filtros que marketplace genérico não replica. Confiança via impressões da comunidade.
						</p>

						{/* Primary CTA */}
						<div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-slide-up" style={{ animationDelay: "300ms" }}>
							<Button size="lg" className="w-full sm:w-auto gap-2" asChild>
								<Link to="/colecao">Explorar marketplace →</Link>
							</Button>
							<Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
								<Link to="/shop/create">Criar minha loja</Link>
							</Button>
						</div>

						{/* Trust indicators */}
						<div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground animate-fade-slide-up" style={{ animationDelay: "400ms" }}>
							<div className="flex items-center gap-1.5">
								<CheckCircle className="h-4 w-4 text-primary" aria-hidden="true" />
								<span>
									{totalVariants}{" "}
									{totalVariants === 1
										? "variante indexada"
										: "variantes indexadas"}
								</span>
							</div>
							<div className="flex items-center gap-1.5">
								<CheckCircle className="h-4 w-4 text-primary" aria-hidden="true" />
								<span>
									{shops.length} {shops.length === 1 ? "loja aberta" : "lojas abertas"}
								</span>
							</div>
							<div className="flex items-center gap-1.5">
								<CheckCircle className="h-4 w-4 text-primary" aria-hidden="true" />
								<span>
									{collectables.length}{" "}
									{collectables.length === 1
										? "colecionável catalogado"
										: "colecionáveis catalogados"}
								</span>
							</div>
						</div>
					</div>
				</div>

				{/* Decorative background blobs */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
					<div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
					<div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-secondary/5 blur-3xl" />
					<div className="absolute top-1/2 -left-20 w-40 h-40 rounded-full bg-accent/10 blur-2xl" />
				</div>
			</section>

			{/* Value Props Section */}
			<section className="py-16 lg:py-24 bg-background">
				<div className="container mx-auto px-4">
					<div className="max-w-3xl mx-auto text-center mb-16">
						<h2 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-4">
							Por que colecionadores escolhem Doceiro
						</h2>
						<p className="text-muted-foreground text-lg">
							Cada decisão de design serve ao mental model de quem coleciona — não ao de quem vende genérico.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
						{valueProps.map((prop, i) => (
							<Card key={prop.title} className="group animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
								<CardContent className="p-6">
									<div className="p-3 rounded-[var(--radius)] bg-primary/10 text-primary mb-4 inline-flex">
										<prop.icon className="h-6 w-6" aria-hidden="true" />
									</div>
									<h3 className="font-display italic text-xl font-semibold text-foreground mb-2">
										{prop.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{prop.desc}
									</p>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* How It Works - Buyer Flow */}
			<section id="como-funciona" className="py-16 lg:py-24 bg-gradient-to-b from-background to-muted/30">
				<div className="container mx-auto px-4">
					<div className="max-w-3xl mx-auto text-center mb-16">
						<Badge variant="secondary" className="mb-4 inline-flex items-center gap-1.5">
							<Sparkles className="h-3 w-3" aria-hidden="true" />
							Como funciona
						</Badge>
						<h2 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-4">
							Para compradores: do desejo à coleção completa
						</h2>
						<p className="text-muted-foreground text-lg">
							Quatro passos do descobrimento ao acompanhamento de valor — sem atrito, sem campos genéricos.
						</p>
					</div>

					<div className="space-y-8 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-8">
						{buyerSteps.map((step, i) => (
							<article key={step.number} className="relative animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
								{/* Step number */}
								<div className="absolute -left-12 top-0 w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-display italic font-semibold text-primary text-lg lg:static lg:mb-4">
									{step.number}
								</div>

								<div className="lg:pl-12">
									<div className="p-3 rounded-[var(--radius)] bg-primary/10 text-primary mb-4 inline-flex">
										<step.icon className="h-6 w-6" aria-hidden="true" />
									</div>
									<h3 className="font-display italic text-xl font-semibold text-foreground mb-2">
										{step.title}
									</h3>
									<p className="text-muted-foreground leading-relaxed">
										{step.desc}
									</p>
								</div>

								{/* Connector line */}
								{i < buyerSteps.length - 1 && (
									<div className="absolute left-5 top-10 bottom-0 w-0.5 bg-primary/20 lg:hidden" aria-hidden="true" />
								)}
							</article>
						))}
					</div>

					{/* Desktop horizontal layout hint */}
					<div className="hidden lg:block mt-12">
						<div className="relative">
							<div className="absolute top-5 left-0 right-0 h-0.5 bg-primary/20" aria-hidden="true" />
							<div className="flex items-start justify-between gap-4">
								{buyerSteps.map((step) => (
									<div key={step.number} className="flex-1 relative z-10">
										<div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-display italic font-semibold text-primary text-lg mx-auto mb-4">
											{step.number}
										</div>
										<div className="p-3 rounded-[var(--radius)] bg-primary/10 text-primary mb-4 inline-flex">
											<step.icon className="h-6 w-6" aria-hidden="true" />
										</div>
										<h3 className="font-display italic text-lg font-semibold text-foreground mb-2 text-center">
											{step.title}
										</h3>
										<p className="text-sm text-muted-foreground text-center leading-relaxed">
											{step.desc}
										</p>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* How It Works - Seller Flow */}
			<section className="py-16 lg:py-24 bg-background">
				<div className="container mx-auto px-4">
					<div className="max-w-3xl mx-auto text-center mb-16">
						<h2 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-4">
							Para vendedores: de loja a especialista reconhecido
						</h2>
						<p className="text-muted-foreground text-lg">
							Listagem eficiente, gestão clara, reputação construída sobre documentação real — não fotos de catálogo.
						</p>
					</div>

					<div className="hidden lg:grid lg:grid-cols-4 lg:gap-6">
						{sellerSteps.map((step, i) => (
							<Card key={step.number} className="animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
								<CardContent className="p-6">
									<div className="w-10 h-10 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center font-display italic font-semibold text-secondary text-lg mb-4">
										{step.number}
									</div>
									<div className="p-3 rounded-[var(--radius)] bg-secondary/10 text-secondary-foreground mb-4 inline-flex">
										<step.icon className="h-6 w-6" aria-hidden="true" />
									</div>
									<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
										{step.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{step.desc}
									</p>
								</CardContent>
							</Card>
						))}
					</div>

					{/* Mobile vertical layout */}
					<div className="lg:hidden space-y-6">
						{sellerSteps.map((step, i) => (
							<Card key={step.number} className="animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
								<CardContent className="p-6">
									<div className="flex items-start gap-4">
										<div className="w-10 h-10 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center font-display italic font-semibold text-secondary text-lg flex-shrink-0">
											{step.number}
										</div>
										<div className="flex-1">
											<div className="p-3 rounded-[var(--radius)] bg-secondary/10 text-secondary-foreground mb-3 inline-flex">
												<step.icon className="h-6 w-6" aria-hidden="true" />
											</div>
											<h3 className="font-display italic text-lg font-semibold text-foreground mb-2">
												{step.title}
											</h3>
											<p className="text-sm text-muted-foreground leading-relaxed">
												{step.desc}
											</p>
										</div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* Social Proof Section */}
			<section className="py-16 lg:py-24 bg-gradient-to-b from-muted/30 to-background">
				<div className="container mx-auto px-4">
					<div className="max-w-3xl mx-auto text-center mb-16">
						<Badge variant="secondary" className="mb-4 inline-flex items-center gap-1.5">
							<Star className="h-3 w-3" aria-hidden="true" />
							O que a comunidade diz
						</Badge>
						<h2 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-4">
							Confiança construída em impressões reais
						</h2>
						<p className="text-muted-foreground text-lg">
							Colecionadores e lojistas que encontraram no Doceiro o marketplace que o hobby merece.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{recentImpressions.length > 0 ? (
							recentImpressions.map((impression, i) => (
								<Card key={impression.id} className="animate-fade-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
									<CardContent className="p-6">
										<div className="mb-4">
											<Rating value={impression.rating} size="md" />
										</div>
										<p className="text-foreground leading-relaxed mb-6">
											{impression.content
												? `"${impression.content}"`
												: `Avaliou com ${impression.rating} estrela${impression.rating !== 1 ? "s" : ""}.`}
										</p>

										<div className="flex items-center gap-3 pt-4 border-t border-border/50">
											<div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-display italic font-semibold text-primary text-sm">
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
									</CardContent>
								</Card>
							))
						) : (
							<Card className="md:col-span-3 animate-fade-slide-up">
								<CardContent className="p-8 text-center">
									<Star
										className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4"
										aria-hidden="true"
									/>
									<h3 className="font-display italic text-xl font-semibold text-foreground mb-2">
										As primeiras impressões estão chegando
									</h3>
									<p className="text-muted-foreground mb-6">
										Compre uma peça e compartilhe sua experiência com a
										comunidade.
									</p>
									<Button asChild>
										<Link to="/colecionaveis">Explorar colecionáveis</Link>
									</Button>
								</CardContent>
							</Card>
						)}
					</div>
				</div>
			</section>

			{/* Final CTA Section */}
			<section className="py-16 lg:py-24 bg-background">
				<div className="container mx-auto px-4">
					<div className="max-w-3xl mx-auto text-center">
						<div className="relative rounded-[calc(var(--radius)+8px)] bg-gradient-to-r from-primary/10 via-background to-secondary/10 p-8 lg:p-12 border border-primary/20">
							{/* Decorative sparkles */}
							<div className="absolute top-4 right-4 flex items-center gap-1 opacity-50" aria-hidden="true">
								<Sparkles className="h-5 w-5 text-primary" />
								<Sparkles className="h-4 w-4 text-primary/50" />
							</div>

							<Sparkles className="h-12 w-12 text-primary mx-auto mb-6" aria-hidden="true" />

							<h2 className="font-display italic text-3xl lg:text-4xl font-semibold text-foreground mb-4">
								Pronto para explorar?
							</h2>
							<p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
								Entre no marketplace onde variante, grau e coleção são campos de verdade.
								Sua próxima aquisição — ou sua loja — começa aqui.
							</p>

							<div className="flex flex-col sm:flex-row items-center justify-center gap-4">
								<Button size="lg" className="w-full sm:w-auto gap-2" asChild>
									<Link to="/colecao">Explorar marketplace →</Link>
								</Button>
								<Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
									<Link to="/shop/create">Criar minha loja</Link>
								</Button>
							</div>

							<p className="mt-6 text-xs text-muted-foreground">
								Sem cadastro para navegar. Conta necessária só para comprar, listar ou salvar coleções.
							</p>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}