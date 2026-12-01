"use client";

import { useAuth } from "@/components/providers/auth-provider";
import {
	addToCart,
	clearCart as clearCartRequest,
	fetchCart,
	removeCartItem,
	updateCartItem,
} from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	type ReactNode,
	createContext,
	useContext,
	useEffect,
	useState,
} from "react";

export interface CartItem {
	id: string;
	collectableId: string;
	variantId: string | null;
	name: string;
	price: number;
	image?: string;
	variantName?: string | null;
	variantCondition?: string | null;
	quantity: number;
}

export interface AddItemInput {
	collectableId: string;
	variantId?: string | null;
	quantity?: number;
}

interface CartContextType {
	items: CartItem[];
	addItem: (item: AddItemInput) => Promise<void>;
	removeItem: (id: string) => Promise<void>;
	updateQuantity: (id: string, quantity: number) => Promise<void>;
	incrementQuantity: (id: string) => Promise<void>;
	decrementQuantity: (id: string) => Promise<void>;
	clearCart: () => Promise<void>;
	getTotalItems: () => number;
	getSubtotal: () => number;
	isOpen: boolean;
	setIsOpen: (open: boolean) => void;
	isLoading: boolean;
	isAuthenticated: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
	const { user, isLoading: isAuthLoading } = useAuth();
	const queryClient = useQueryClient();
	const [isOpen, setIsOpen] = useState(false);

	const cartQuery = useQuery({
		queryKey: ["cart"],
		queryFn: fetchCart,
		enabled: !!user,
		retry: false,
	});

	useEffect(() => {
		if (!isAuthLoading && !user) {
			queryClient.removeQueries({ queryKey: ["cart"] });
		}
	}, [isAuthLoading, queryClient, user]);

	const items: CartItem[] = (cartQuery.data?.items ?? []).map((entry) => ({
		id: entry.id,
		collectableId: entry.collectableId,
		variantId: entry.variantId,
		name: entry.collectableName,
		price: entry.effectivePrice,
		image: entry.variantImage || entry.collectableImage,
		variantName: entry.variantName,
		variantCondition: entry.variantCondition,
		quantity: entry.quantity,
	}));

	const requireUser = () => {
		if (!user) {
			throw new Error("AUTH_REQUIRED");
		}
	};

	const refreshCart = async () => {
		await queryClient.invalidateQueries({ queryKey: ["cart"] });
	};

	const addItem = async ({
		collectableId,
		variantId,
		quantity = 1,
	}: AddItemInput) => {
		requireUser();
		await addToCart({
			collectable_id: collectableId,
			variant_id: variantId ?? undefined,
			quantity,
		});
		await refreshCart();
	};

	const removeItem = async (id: string) => {
		requireUser();
		await removeCartItem(id);
		await refreshCart();
	};

	const updateQuantity = async (id: string, quantity: number) => {
		requireUser();
		if (quantity <= 0) {
			await removeCartItem(id);
		} else {
			await updateCartItem(id, quantity);
		}
		await refreshCart();
	};

	const incrementQuantity = async (id: string) => {
		const item = items.find((entry) => entry.id === id);
		if (item) {
			await updateQuantity(id, item.quantity + 1);
		}
	};

	const decrementQuantity = async (id: string) => {
		const item = items.find((entry) => entry.id === id);
		if (item) {
			await updateQuantity(id, item.quantity - 1);
		}
	};

	const clearCart = async () => {
		requireUser();
		await clearCartRequest();
		await refreshCart();
	};

	const getTotalItems = () =>
		items.reduce((sum, item) => sum + item.quantity, 0);

	const getSubtotal = () =>
		items.reduce((sum, item) => sum + item.price * item.quantity, 0);

	return (
		<CartContext.Provider
			value={{
				items,
				addItem,
				removeItem,
				updateQuantity,
				incrementQuantity,
				decrementQuantity,
				clearCart,
				getTotalItems,
				getSubtotal,
				isOpen,
				setIsOpen,
				isLoading: cartQuery.isLoading,
				isAuthenticated: !!user,
			}}
		>
			{children}
		</CartContext.Provider>
	);
}

export function useCart() {
	const context = useContext(CartContext);
	if (!context) {
		throw new Error("useCart must be used within a CartProvider");
	}
	return context;
}
