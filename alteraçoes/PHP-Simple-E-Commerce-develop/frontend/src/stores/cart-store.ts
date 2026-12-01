import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
	id: string;
	name: string;
	price: number;
	image?: string;
	quantity: number;
}

interface CartState {
	items: CartItem[];
	addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
	removeItem: (id: string) => void;
	updateQuantity: (id: string, quantity: number) => void;
	incrementQuantity: (id: string) => void;
	decrementQuantity: (id: string) => void;
	clearCart: () => void;
	getTotalItems: () => number;
	getSubtotal: () => number;
}

const STORAGE_KEY = "doceiro:cart";

export const useCartStore = create<CartState>()(
	persist(
		(set, get) => ({
			items: [],

			addItem: (item, quantity = 1) => {
				set((state) => {
					const existing = state.items.find((i) => i.id === item.id);
					if (existing) {
						return {
							items: state.items.map((i) =>
								i.id === item.id
									? { ...i, quantity: i.quantity + quantity }
									: i,
							),
						};
					}
					return { items: [...state.items, { ...item, quantity }] };
				});
			},

			removeItem: (id) => {
				set((state) => ({
					items: state.items.filter((i) => i.id !== id),
				}));
			},

			updateQuantity: (id, quantity) => {
				set((state) => {
					if (quantity <= 0) {
						return { items: state.items.filter((i) => i.id !== id) };
					}
					return {
						items: state.items.map((i) =>
							i.id === id ? { ...i, quantity } : i,
						),
					};
				});
			},

			incrementQuantity: (id) => {
				set((state) => ({
					items: state.items.map((i) =>
						i.id === id ? { ...i, quantity: i.quantity + 1 } : i,
					),
				}));
			},

			decrementQuantity: (id) => {
				set((state) => {
					const item = state.items.find((i) => i.id === id);
					if (!item || item.quantity <= 1) {
						return { items: state.items.filter((i) => i.id !== id) };
					}
					return {
						items: state.items.map((i) =>
							i.id === id ? { ...i, quantity: i.quantity - 1 } : i,
						),
					};
				});
			},

			clearCart: () => set({ items: [] }),

			getTotalItems: () => {
				return get().items.reduce((sum, item) => sum + item.quantity, 0);
			},

			getSubtotal: () => {
				return get().items.reduce(
					(sum, item) => sum + item.price * item.quantity,
					0,
				);
			},
		}),
		{
			name: STORAGE_KEY,
			storage: createJSONStorage(() => localStorage),
		},
	),
);
