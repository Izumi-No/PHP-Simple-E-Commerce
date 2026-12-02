"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { useDashboardSidebar } from "./dashboard-sidebar-context";
import {
	ChevronLeft,
	Layers,
	LayoutDashboard,
	LogOut,
	Package,
	Settings,
	Store,
	Tag,
	Users,
} from "lucide-react";
import { type ReactNode, useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const navigation = [
	{ name: "Visão Geral", href: "/dashboard", icon: LayoutDashboard },
	{ name: "Colecionáveis", href: "/dashboard/collectables", icon: Package },
	{ name: "Coleções", href: "/dashboard/collections", icon: Layers },
	{ name: "Tags", href: "/dashboard/tags", icon: Tag },
	{ name: "Configurações", href: "/dashboard/settings", icon: Settings },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
	const { isOpen: sidebarOpen, setIsOpen: setSidebarOpen } = useDashboardSidebar();
	const [collapsed, setCollapsed] = useState(false);
	const [mounted, setMounted] = useState(false);
	const location = useLocation();
	const { logout } = useAuth();

	useEffect(() => {
		setMounted(true);
	}, []);

	const isMobile = mounted && typeof window !== "undefined" && window.innerWidth < 1024;

	// Sidebar is positioned below the shared Header (h-16 = 64px = top-16)
	const sidebarTop = "top-16";

	return (
		<div className="min-h-screen bg-background lg:flex">
			{/* Mobile sidebar overlay */}
			{isMobile && sidebarOpen && (
				<div
					className="fixed inset-0 z-40 bg-black/50 lg:hidden"
					onClick={() => setSidebarOpen(false)}
					aria-hidden="true"
				/>
			)}

			{/* Sidebar */}
			<aside
				id="dashboard-sidebar"
				className={cn(
					`fixed ${sidebarTop} left-0 z-50 h-[calc(100vh-4rem)] bg-card border-r border-border/50 transition-all duration-300 lg:sticky lg:top-16 lg:z-auto lg:h-[calc(100vh-4rem)] lg:shrink-0`,
					collapsed ? "w-20" : "w-64",
					isMobile
						? sidebarOpen
							? "translate-x-0"
							: "-translate-x-full"
						: "translate-x-0",
				)}
				aria-label="Navegação do painel"
			>
				<nav
					className="flex flex-col h-full p-4 space-y-2"
					aria-label="Menu principal"
				>
					{navigation.map((item) => {
						const isActive =
							location.pathname === item.href ||
							location.pathname.startsWith(`${item.href}/`);
						return (
							<NavLink
								key={item.name}
								to={item.href}
								className={cn(
									"flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
									isActive
										? "bg-primary/10 text-primary"
										: "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
									collapsed && "justify-center px-0",
								)}
								aria-current={isActive ? "page" : undefined}
								onClick={() => isMobile && setSidebarOpen(false)}
							>
								<item.icon
									className="h-5 w-5 flex-shrink-0"
									aria-hidden="true"
								/>
								{!collapsed && <span>{item.name}</span>}
							</NavLink>
						);
					})}

					<div className="border-t border-border/50 my-2 pt-2" />

					<Link
						to="/"
						className={cn(
							"flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors",
							collapsed && "justify-center px-0",
						)}
						onClick={() => isMobile && setSidebarOpen(false)}
					>
						<Store className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
						{!collapsed && <span>Ver Loja</span>}
					</Link>

					<Link
						to="/admin"
						className={cn(
							"flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors",
							collapsed && "justify-center px-0",
						)}
						onClick={() => isMobile && setSidebarOpen(false)}
					>
						<Users className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
						{!collapsed && <span>Admin</span>}
					</Link>

					<div className="mt-auto border-t border-border/50 pt-2" />

					<button
						onClick={() => logout()}
						className={cn(
							"flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors",
							collapsed && "justify-center px-0",
						)}
					>
						<LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
						{!collapsed && <span>Sair</span>}
					</button>
				</nav>

				{/* Collapse toggle */}
				<button
					onClick={() => setCollapsed(!collapsed)}
					className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-muted/50 hover:bg-muted transition-colors lg:hidden"
					aria-label={collapsed ? "Expandir menu" : "Colapsar menu"}
					aria-expanded={!collapsed}
				>
					<ChevronLeft
						className={cn(
							"h-4 w-4 transition-transform",
							collapsed && "rotate-180",
						)}
						aria-hidden="true"
					/>
				</button>
			</aside>

			{/* Main content */}
			<main className="w-full min-w-0 flex-1 transition-all duration-300">
				<div className="p-4 lg:p-6 pt-4 lg:pt-6">{children}</div>
			</main>
		</div>
	);
}
