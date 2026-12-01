"use client";

import { Heart, Mail, Shield, Sparkles, Truck } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
	const links = {
		shop: [
			{ label: "Todos os colecionáveis", href: "/" },
			{ label: "Plush & Bonecos", href: "/#plush" },
			{ label: "Art Toys", href: "/#art-toys" },
			{ label: "Chaveiros", href: "/#chaveiros" },
			{ label: "Adesivos", href: "/#adesivos" },
		],
		help: [
			{ label: "Perguntas frequentes", href: "/faq" },
			{ label: "Frete & Entrega", href: "/shipping" },
			{ label: "Trocas & Devoluções", href: "/returns" },
			{ label: "Contato", href: "/contact" },
		],
		about: [
			{ label: "Nossa história", href: "/about" },
			{ label: "Feito à mão", href: "/handmade" },
			{ label: "Sustentabilidade", href: "/sustainability" },
			{ label: "Programa de fidelidade", href: "/loyalty" },
		],
	};

	const benefits = [
		{ icon: Truck, label: "Frete grátis", desc: "Acima de R$ 199" },
		{ icon: Shield, label: "Compra segura", desc: "Proteção total" },
		{ icon: Heart, label: "Embalagem-presente", desc: "Com laço e cartão" },
		{ icon: Mail, label: "Suporte carinhoso", desc: "Resposta em 24h" },
	];

	return (
		<footer
			className="border-t border-border/50 bg-muted/30"
			role="contentinfo"
		>
			<div className="container mx-auto px-4 py-12 lg:py-16">
				<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
					<div className="lg:col-span-2 space-y-4">
						<Link
							to="/"
							className="flex items-center gap-2 font-display italic font-semibold text-2xl text-foreground"
						>
							<Sparkles className="h-7 w-7 text-primary" aria-hidden="true" />
							<span>Doceiro</span>
						</Link>
						<p className="text-sm text-muted-foreground max-w-xs">
							Mercado de colecionáveis artesanais feitos com carinho. Cada peça
							é única, pintada à mão, enviada em embalagem-presente com laço,
							cartão de gratidão e adesivo surpresa. ✿
						</p>
						<div className="flex items-center gap-4 text-sm text-muted-foreground">
							<span>Feito com</span>
							<Heart className="h-4 w-4 text-primary" aria-label="amor" />
							<span>no Brasil</span>
						</div>
					</div>

					<nav aria-label="Loja">
						<h3 className="font-display italic font-semibold text-foreground mb-4">
							Loja
						</h3>
						<ul className="space-y-2">
							{links.shop.map((link) => (
								<li key={link.href}>
									<Link
										to={link.href}
										className="text-sm text-muted-foreground hover:text-foreground transition-colors"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<nav aria-label="Ajuda">
						<h3 className="font-display italic font-semibold text-foreground mb-4">
							Ajuda
						</h3>
						<ul className="space-y-2">
							{links.help.map((link) => (
								<li key={link.href}>
									<Link
										to={link.href}
										className="text-sm text-muted-foreground hover:text-foreground transition-colors"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<nav aria-label="Sobre nós">
						<h3 className="font-display italic font-semibold text-foreground mb-4">
							Sobre nós
						</h3>
						<ul className="space-y-2">
							{links.about.map((link) => (
								<li key={link.href}>
									<Link
										to={link.href}
										className="text-sm text-muted-foreground hover:text-foreground transition-colors"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				</div>

				<div className="mt-12 pt-8 border-t border-border/50">
					<div className="grid gap-6 md:grid-cols-4">
						{benefits.map((benefit) => (
							<div key={benefit.label} className="flex items-start gap-3">
								<benefit.icon
									className="h-5 w-5 text-primary flex-shrink-0 mt-0.5"
									aria-hidden="true"
								/>
								<div>
									<p className="font-medium text-sm text-foreground">
										{benefit.label}
									</p>
									<p className="text-xs text-muted-foreground">
										{benefit.desc}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>

				<div className="mt-12 pt-8 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
					<p className="text-xs text-muted-foreground text-center md:text-left">
						© {new Date().getFullYear()} Doceiro. Todos os direitos reservados.
					</p>
					<div className="flex items-center gap-4">
						<a
							href="#"
							className="text-muted-foreground hover:text-foreground transition-colors"
							aria-label="Instagram"
						>
							<svg
								className="h-5 w-5"
								fill="currentColor"
								viewBox="0 0 24 24"
								aria-hidden="true"
							>
								<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44 1.44-.645 1.44-1.44-.645-1.44-1.44-1.44z" />
							</svg>
						</a>
						<a
							href="#"
							className="text-muted-foreground hover:text-foreground transition-colors"
							aria-label="TikTok"
						>
							<svg
								className="h-5 w-5"
								fill="currentColor"
								viewBox="0 0 24 24"
								aria-hidden="true"
							>
								<path d="M12.548.658c-.65.155-1.33.257-2.029.333C14.916 5.84 12.874 12.127 9.88 15.286c.597.053 1.181.073 1.77.073 1.733 0 3.392-.436 4.797-1.253-1.821-.048-3.072-.993-3.468-2.373v.042c0 1.923.686 3.604 2.273 4.897-.754-.025-1.44-.244-2.018-.626.315.845 1.137 1.539 2.123 1.71-.377-1.134-1.107-2.177-2.245-2.67v.052c1.18.754 2.868 1.063 4.271.747.02-.605.023-1.21.023-1.815 0-.714-.203-1.383-.56-1.931 1.961.658 3.324 2.192 3.456 4.176.858-.025 1.697-.224 2.497-.61-2.178.473-4.021 1.33-5.203 2.418 1.382-.084 2.71-.324 3.962-.667-.125 1.065-.427 2.049-.91 2.949.415.11.847.168 1.293.168 2.502 0 4.84-2.028 4.84-4.52 0-.283-.01-.565-.03-.843.826-.54 1.51-1.288 2.035-2.144-.277.327-.595.606-.945.833.331-.155.633-.34.9-.548-.221.507-.53.96-.916 1.307.419-.06.82-.187 1.206-.351-.284.695-.676 1.314-1.145 1.845-.712.857-1.722 1.498-3.021 1.498-2.243 0-4.32-1.005-5.266-2.597 2.621 2.1 5.814 3.34 9.365 3.34 6.804 0 10.508-5.526 10.508-12.32 0-.19 0-.378-.01-.563.72-.476 1.344-1.115 1.792-1.886C23.815 3.115 21.625 1.406 18.816.835c-.777.04-1.545.175-2.268.373z" />
							</svg>
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}
