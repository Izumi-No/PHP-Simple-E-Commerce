"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export function NotFoundPage() {
	const location = useLocation();

	return (
		<div className="min-h-screen bg-background flex items-center justify-center px-4">
			<Card className="max-w-md w-full text-center p-8">
				<CardContent className="p-0">
					<Sparkles
						className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4"
						aria-hidden="true"
					/>
					<h1 className="font-display italic text-3xl font-semibold text-foreground mb-2">
						Página não encontrada
					</h1>
					<p className="text-muted-foreground mb-2">
						A página{" "}
						<code className="text-sm bg-muted px-1.5 py-0.5 rounded">
							{location.pathname}
						</code>{" "}
						não existe ou foi movida.
					</p>
					<p className="text-sm text-muted-foreground mb-6">
						Que tal explorar os colecionáveis disponíveis?
					</p>
					<div className="flex flex-col sm:flex-row gap-3 justify-center">
						<Button asChild>
							<Link to="/colecionaveis">Ver colecionáveis</Link>
						</Button>
						<Button variant="outline" asChild>
							<Link to="/">Voltar ao início</Link>
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
