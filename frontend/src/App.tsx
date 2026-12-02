import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { DashboardSidebarProvider } from "@/components/layout/dashboard-sidebar-context";
import { CartSheet } from "@/components/marketplace/cart/cart-sheet";
import { useAuth } from "@/components/providers/auth-provider";
import { AdminDashboardPage } from "@/pages/admin";
import { AdminProductsPage } from "@/pages/admin-products";
import { CatalogPage } from "@/pages/catalog";
import { CheckoutPage } from "@/pages/checkout";
import { DashboardPage } from "@/pages/dashboard";
import { CollectableFormPage } from "@/pages/dashboard/collectable-form";
import { CollectablesDashboardPage } from "@/pages/dashboard/collectables";
import { CollectionsDashboardPage } from "@/pages/dashboard/collections";
import { SettingsDashboardPage } from "@/pages/dashboard/settings";
import { TagsDashboardPage } from "@/pages/dashboard/tags";
import { VariantsDashboardPage } from "@/pages/dashboard/variants";
import { HomePage } from "@/pages/home";
import { LandingPage } from "@/pages/landing";
import { LoginPage } from "@/pages/login";
import { NotFoundPage } from "@/pages/not-found";
import { ProductDetailPage } from "@/pages/product-detail";
import { RegisterPage } from "@/pages/register";
import { ShopCreatePage } from "@/pages/shop-create";
import { ShopStorefrontPage } from "@/pages/shop-storefront";
import { WishlistPage } from "@/pages/wishlist";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

// Redirect /colecao to /colecionaveis for backward compatibility
function ColecaoRedirect() {
	return <Navigate to="/colecionaveis" replace />;
}

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
	const { user, isLoading } = useAuth();

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background">
				<div className="animate-pulse flex items-center gap-2 text-muted-foreground">
					<svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24">
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
							fill="none"
						/>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						/>
					</svg>
					Carregando...
				</div>
			</div>
		);
	}

	if (!user) {
		return <Navigate to="/login" replace />;
	}

	return <>{children}</>;
}

// Shop owner route wrapper
function ShopOwnerRoute({ children }: { children: React.ReactNode }) {
	const { user, isLoading } = useAuth();

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background">
				<div className="animate-pulse flex items-center gap-2 text-muted-foreground">
					<svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24">
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
							fill="none"
						/>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						/>
					</svg>
					Carregando...
				</div>
			</div>
		);
	}

	if (!user?.shopId) {
		return <Navigate to="/shop/create" replace />;
	}

	return <>{children}</>;
}

// Admin route wrapper
function AdminRoute({ children }: { children: React.ReactNode }) {
	const { user, isLoading } = useAuth();

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background">
				<div className="animate-pulse flex items-center gap-2 text-muted-foreground">
					<svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24">
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
							fill="none"
						/>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						/>
					</svg>
					Carregando...
				</div>
			</div>
		);
	}

	// In a real app, check for admin role
	// For now, allow any authenticated user to access admin
	if (!user) {
		return <Navigate to="/login" replace />;
	}

	return <>{children}</>;
}

function AppRoutes() {
	return (
		<Routes>
			{/* Public routes */}
			<Route path="/" element={<LandingPage />} />
			<Route path="/colecao" element={<ColecaoRedirect />} />
			<Route path="/colecionaveis" element={<CatalogPage />} />
			<Route path="/marketplace" element={<HomePage />} />
			<Route path="/product/:id" element={<ProductDetailPage />} />
			<Route path="/wishlist" element={<WishlistPage />} />
			<Route path="/checkout" element={<CheckoutPage />} />
			<Route path="/cadastro" element={<RegisterPage />} />
			<Route path="/login" element={<LoginPage />} />
			<Route path="/shop/create" element={<ShopCreatePage />} />
			<Route path="/shop/:shopId" element={<ShopStorefrontPage />} />

			{/* Protected routes (require login) */}
			<Route
				path="/dashboard/*"
				element={
					<ProtectedRoute>
						<ShopOwnerRoute>
							<Routes>
								<Route path="/" element={<DashboardPage />} />
								<Route
									path="collectables"
									element={<CollectablesDashboardPage />}
								/>
								<Route
									path="collectables/new"
									element={<CollectableFormPage />}
								/>
								<Route
									path="collectables/:id/edit"
									element={<CollectableFormPage />}
								/>
								<Route
									path="collectables/:id/variants"
									element={<VariantsDashboardPage />}
								/>
								<Route
									path="collections"
									element={<CollectionsDashboardPage />}
								/>
								<Route path="tags" element={<TagsDashboardPage />} />
								<Route path="settings" element={<SettingsDashboardPage />} />
							</Routes>
						</ShopOwnerRoute>
					</ProtectedRoute>
				}
			/>

			{/* Admin routes */}
			<Route
				path="/admin/*"
				element={
					<ProtectedRoute>
						<AdminRoute>
							<Routes>
								<Route path="/" element={<AdminDashboardPage />} />
								<Route path="products" element={<AdminProductsPage />} />
							</Routes>
						</AdminRoute>
					</ProtectedRoute>
				}
			/>
			<Route path="*" element={<NotFoundPage />} />
		</Routes>
	);
}

function App() {
	return (
		<BrowserRouter>
			<DashboardSidebarProvider>
				<div className="min-h-screen flex flex-col bg-background">
					<Header />
					<main className="flex-1">
						<AppRoutes />
					</main>
					<Footer />
					<CartSheet />
				</div>
			</DashboardSidebarProvider>
		</BrowserRouter>
	);
}

export default App;
