"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useDashboardSidebar } from "./dashboard-sidebar-context";
import {
	LogOut,
	Menu,
	Settings,
	ShoppingBag,
	Sparkles,
	Store,
	User,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export function Header() {
	const { user, logout: authLogout, isLoading } = useAuth();
	const { getTotalItems, setIsOpen: setCartOpen } = useCart();
	const { isOpen: sidebarOpen, toggle: toggleSidebar } = useDashboardSidebar();
	const navigate = useNavigate();
	const location = useLocation();
	const totalItems = getTotalItems();

	const isDashboardRoute = location.pathname.startsWith("/dashboard");

	const handleLogout = async () => {
		await authLogout();
		navigate("/");
	};

	if (isLoading) {
		return (
			<header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
				<div className="container mx-auto px-4">
					<div className="flex h-16 items-center justify-between gap-4">
						<Link
							to="/"
							className="flex items-center gap-2 font-display italic font-semibold text-xl text-foreground"
							aria-label="Doceiro - Início"
						>
							<Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
							<span>Doceiro</span>
						</Link>
						<div className="flex items-center gap-3">
							<ThemeToggle />
							<Button
								variant="ghost"
								size="icon"
								disabled
								aria-label="Carrinho"
							>
								<ShoppingBag className="h-5 w-5" aria-hidden="true" />
							</Button>
						</div>
					</div>
				</div>
			</header>
		);
	}

	return (
		<header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
			<div className="container mx-auto px-4">
				<div className="flex h-16 items-center justify-between gap-4">
					<Link
						to="/"
						className="flex items-center gap-2 font-display italic font-semibold text-xl text-foreground hover:opacity-80 transition-opacity"
						aria-label="Doceiro - Início"
					>
						<Sparkles className="h-6 w-6 text-primary" aria-hidden="true" />
						<span>Doceiro</span>
					</Link>

					<nav
						className="hidden flex-1 items-center justify-center gap-6 lg:flex"
						aria-label="Navegação principal"
					>
						<Link
							to="/colecionaveis"
							className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
						>
							Colecionáveis
						</Link>
						<Link
							to="/wishlist"
							className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
						>
							Lista de Desejos
						</Link>
					</nav>

					<div className="flex items-center gap-3">
						{/* Dashboard sidebar toggle on mobile */}
						{isDashboardRoute && (
							<Button
								variant="ghost"
								size="icon"
								className="lg:hidden"
								onClick={toggleSidebar}
								aria-label={sidebarOpen ? "Fechar menu do painel" : "Abrir menu do painel"}
								aria-expanded={sidebarOpen}
								aria-controls="dashboard-sidebar"
							>
								<Menu className="h-5 w-5" aria-hidden="true" />
							</Button>
						)}

						<ThemeToggle />

						<Button
							variant="ghost"
							size="icon"
							onClick={() => setCartOpen(true)}
							aria-label={
								totalItems > 0
									? `Carrinho com ${totalItems} itens`
									: "Carrinho vazio"
							}
							className="relative"
						>
							<ShoppingBag className="h-5 w-5" aria-hidden="true" />
							{totalItems > 0 && (
								<span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium animate-pulse-badge">
									{totalItems > 99 ? "99+" : totalItems}
								</span>
							)}
						</Button>

						{user ? (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<Button
										variant="ghost"
										className="relative h-10 w-10 rounded-full"
									>
										<div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
											<User
												className="h-4 w-4 text-primary"
												aria-hidden="true"
											/>
										</div>
									</Button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="w-56">
									<DropdownMenuLabel className="font-medium">
										<div className="flex flex-col space-y-1">
											<p className="text-sm font-medium text-foreground">
												{user.name || user.nickname}
											</p>
											<p className="text-xs text-muted-foreground">
												@{user.nickname}
											</p>
										</div>
									</DropdownMenuLabel>
									<DropdownMenuSeparator />
									<DropdownMenuItem asChild>
										<Link to="/dashboard" className="flex items-center gap-2">
											<Store className="h-4 w-4" aria-hidden="true" />
											Painel da Loja
										</Link>
									</DropdownMenuItem>
									<DropdownMenuItem asChild>
										<Link
											to="/dashboard/settings"
											className="flex items-center gap-2"
										>
											<Settings className="h-4 w-4" aria-hidden="true" />
											Configurações
										</Link>
									</DropdownMenuItem>
									<DropdownMenuSeparator />
									<DropdownMenuItem
										onClick={handleLogout}
										className="flex items-center gap-2 text-destructive focus:text-destructive"
									>
										<LogOut className="h-4 w-4" aria-hidden="true" />
										Sair
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						) : (
							<div className="flex items-center gap-2">
								<Link
									to="/login"
									className="hidden lg:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-[var(--radius)]"
								>
									Entrar
								</Link>
								<Link
									to="/cadastro"
									className="btn-base btn-md btn-primary"
								>
									<Sparkles className="h-4 w-4" aria-hidden="true" />
									Criar loja
								</Link>
							</div>
						)}
					</div>
				</div>
			</div>
		</header>
	);
}
