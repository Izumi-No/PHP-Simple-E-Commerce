import axios from "axios";

/**
 * Accepts a full URL (https://api.example.com) or a bare host (api.example.com),
 * so Render's `fromService: { property: host }` can be used as-is.
 */
function normalizeApiUrl(raw: string): string {
	if (/^https?:\/\//i.test(raw)) {
		return raw.replace(/\/+$/, "");
	}
	return `https://${raw.replace(/^\/+|\/+$/g, "")}`;
}

const API_URL = normalizeApiUrl(
	import.meta.env.VITE_API_URL ||
		(typeof process !== "undefined" && process.env?.API_URL) ||
		"http://localhost:8080",
);

export const api = axios.create({
	baseURL: API_URL,
	headers: {
		Accept: "application/json",
		"Content-Type": "application/json",
	},
	timeout: 10000,
	withCredentials: true,
});

api.interceptors.response.use(
	(response) => response,
	(error) => {
		console.error("API Error:", error.response?.status, error.message);
		return Promise.reject(error);
	},
);

/* ---------- Products (legacy) ---------- */
export interface ProductDTO {
	id: string;
	name: string;
	price: number;
	description: string;
	quantity: number;
	image_url: string;
	rating?: number;
	badge?: string;
	category?: string;
}

export interface Product {
	id: string;
	name: string;
	price: number;
	description: string;
	stock: number;
	image: string;
	rating?: number;
	badge?: string;
	category?: string;
}

export function productFromDTO(dto: ProductDTO): Product {
	return {
		id: dto.id,
		name: dto.name,
		price: dto.price,
		description: dto.description,
		stock: dto.quantity,
		image: dto.image_url,
		rating: dto.rating,
		badge: dto.badge,
		category: dto.category,
	};
}

export async function fetchProducts(): Promise<Product[]> {
	const response = await api.get<ProductDTO[]>("/products");
	const data = response.data;
	const items = Array.isArray(data)
		? data
		: ((data as any).data ?? (data as any).items ?? []);
	return items.map(productFromDTO);
}

export async function fetchProductById(id: string): Promise<Product> {
	const response = await api.get<ProductDTO | { data: ProductDTO }>(
		`/products/${id}`,
	);
	const data = response.data;
	const dto =
		typeof data === "object" && data !== null && "data" in data
			? data.data
			: data;
	return productFromDTO(dto);
}

export interface ProductRequest {
	name: string;
	price: number;
	description: string;
	quantity: number;
	image_url: string;
}

export async function createProduct(data: ProductRequest): Promise<Product> {
	const response = await api.post<{ data: ProductDTO }>("/products", data);
	return productFromDTO(response.data.data);
}

export async function updateProduct(
	id: string,
	data: Partial<ProductRequest>,
): Promise<Product> {
	const response = await api.put<{ data: ProductDTO }>(`/products/${id}`, data);
	return productFromDTO(response.data.data);
}

export async function deleteProduct(id: string): Promise<void> {
	await api.delete(`/products/${id}`);
}

/* ---------- Shops ---------- */
export interface ShopDTO {
	id: string;
	name: string;
	banner: string | null;
	owner: string;
	created_at?: string | null;
	updated_at?: string | null;
}

export interface Shop {
	id: string;
	name: string;
	banner: string | null;
	owner: string;
	createdAt: Date;
	updatedAt: Date;
}

export function shopFromDTO(dto: ShopDTO): Shop {
	return {
		id: dto.id,
		name: dto.name,
		banner: dto.banner,
		owner: dto.owner,
		createdAt: dto.created_at ? new Date(dto.created_at) : new Date(),
		updatedAt: dto.updated_at ? new Date(dto.updated_at) : new Date(),
	};
}

export interface ShopCreateRequest {
	name: string;
	banner?: string;
}

export interface ShopUpdateRequest {
	name?: string;
	banner?: string | null;
}

export async function fetchShops(): Promise<Shop[]> {
	const response = await api.get<{ data: ShopDTO[] }>("/shops");
	return response.data.data.map(shopFromDTO);
}

export async function fetchShopById(id: string): Promise<Shop> {
	const response = await api.get<{ data: ShopDTO }>(`/shops/${id}`);
	return shopFromDTO(response.data.data);
}

export async function fetchMyShop(): Promise<Shop> {
	const response = await api.get<{ data: ShopDTO }>("/shops/me");
	return shopFromDTO(response.data.data);
}

export async function createShop(data: ShopCreateRequest): Promise<Shop> {
	const response = await api.post<{ data: ShopDTO }>("/shops", data);
	return shopFromDTO(response.data.data);
}

export async function updateShop(
	id: string,
	data: ShopUpdateRequest,
): Promise<Shop> {
	const response = await api.put<{ data: ShopDTO }>(`/shops/${id}`, data);
	return shopFromDTO(response.data.data);
}

export async function deleteShop(id: string): Promise<void> {
	await api.delete(`/shops/${id}`);
}

/* ---------- Collectables ---------- */
export interface CollectableVariantDTO {
	id: string;
	collectable_id: string;
	name: string;
	condition: string;
	edition: string | null;
	grading: string | null;
	price_override: number | null;
	quantity: number;
	image_url: string | null;
}

export interface CollectableVariant {
	id: string;
	collectableId: string;
	name: string;
	condition: string;
	edition: string | null;
	grading: string | null;
	priceOverride: number | null;
	quantity: number;
	imageUrl: string | null;
}

export interface CollectableDTO {
	id: string;
	shop_id: string;
	collection_id: string | null;
	name: string;
	description: string;
	images: string[];
	price: number;
	variants: CollectableVariantDTO[];
	tags: Array<{ id: string; name: string }>;
}

export interface Collectable {
	id: string;
	shopId: string;
	collectionId: string | null;
	name: string;
	description: string;
	images: string[];
	price: number;
	variants: CollectableVariant[];
	tags: Array<{ id: string; name: string }>;
	// Compatibility fields for existing components
	stock?: number;
	badge?: string;
	category?: string;
	rating?: number;
	image?: string;
}

export function collectableFromDTO(dto: CollectableDTO): Collectable {
	return {
		id: dto.id,
		shopId: dto.shop_id,
		collectionId: dto.collection_id,
		name: dto.name,
		description: dto.description,
		images: dto.images,
		price: dto.price,
		variants: dto.variants.map((v) => ({
			id: v.id,
			collectableId: v.collectable_id,
			name: v.name,
			condition: v.condition,
			edition: v.edition,
			grading: v.grading,
			priceOverride: v.price_override,
			quantity: v.quantity,
			imageUrl: v.image_url,
		})),
		tags: dto.tags,
		stock: dto.variants.reduce((sum, v) => sum + v.quantity, 0),
		image: dto.images[0],
	};
}

export interface CollectableListDTO {
	id: string;
	shop_id: string;
	collection_id: string | null;
	name: string;
	description: string;
	image: string;
	price: number;
	variants_count: number;
	stock?: number;
	badge?: string;
	category?: string;
	rating?: number;
}

export interface CollectableListItem {
	id: string;
	shopId: string;
	collectionId: string | null;
	name: string;
	description: string;
	image: string;
	price: number;
	variantsCount: number;
	stock?: number;
	badge?: string;
	category?: string;
	rating?: number;
}

export function collectableListItemFromDTO(
	dto: CollectableListDTO,
): CollectableListItem {
	return {
		id: dto.id,
		shopId: dto.shop_id,
		collectionId: dto.collection_id,
		name: dto.name,
		description: dto.description,
		image: dto.image,
		price: dto.price,
		variantsCount: dto.variants_count,
		stock: dto.stock,
		badge: dto.badge,
		category: dto.category,
		rating: dto.rating,
	};
}

export async function fetchCollectables(params?: {
	shopId?: string;
	collectionId?: string;
	search?: string;
}): Promise<CollectableListItem[]> {
	const query = new URLSearchParams();
	if (params?.shopId) query.set("shop_id", params.shopId);
	if (params?.collectionId) query.set("collection_id", params.collectionId);
	if (params?.search) query.set("search", params.search);

	const response = await api.get<{ data: CollectableListDTO[] }>(
		`/collectables?${query.toString()}`,
	);
	return response.data.data.map(collectableListItemFromDTO);
}

export async function fetchCollectableById(id: string): Promise<Collectable> {
	const response = await api.get<{ data: CollectableDTO }>(
		`/collectables/${id}`,
	);
	return collectableFromDTO(response.data.data);
}

export interface CollectableCreateRequest {
	shop_id: string;
	collection_id?: string;
	name: string;
	description: string;
	images: string[];
	price: number;
}

export async function createCollectable(
	data: CollectableCreateRequest,
): Promise<Collectable> {
	const response = await api.post<{ data: CollectableDTO }>(
		"/collectables",
		data,
	);
	return collectableFromDTO(response.data.data);
}

export interface CollectableUpdateRequest {
	name?: string;
	description?: string;
	images?: string[];
	price?: number;
	collection_id?: string | null;
}

export async function updateCollectable(
	id: string,
	data: CollectableUpdateRequest,
): Promise<Collectable> {
	const response = await api.put<{ data: CollectableDTO }>(
		`/collectables/${id}`,
		data,
	);
	return collectableFromDTO(response.data.data);
}

export async function deleteCollectable(id: string): Promise<void> {
	await api.delete(`/collectables/${id}`);
}

/* ---------- Collectable Variants ---------- */
export interface CollectableVariantRequest {
	collectable_id: string;
	name: string;
	condition: string;
	edition?: string;
	grading?: string;
	price_override?: number;
	quantity?: number;
	image_url?: string;
}

export async function fetchVariantById(
	id: string,
): Promise<CollectableVariant> {
	const response = await api.get<{ data: CollectableVariantDTO }>(
		`/collectable-variants/${id}`,
	);
	return variantFromDTO(response.data.data);
}

export async function fetchVariants(
	collectableId: string,
): Promise<CollectableVariant[]> {
	const response = await api.get<{ data: CollectableVariantDTO[] }>(
		`/collectables/${collectableId}/variants`,
	);
	return response.data.data.map(variantFromDTO);
}

export async function createVariant(
	collectableId: string,
	data: Omit<CollectableVariantRequest, "collectable_id">,
): Promise<CollectableVariant> {
	const response = await api.post<{ data: CollectableVariantDTO }>(
		`/collectables/${collectableId}/variants`,
		{ collectable_id: collectableId, ...data },
	);
	return variantFromDTO(response.data.data);
}

export async function updateVariant(
	id: string,
	data: Partial<Omit<CollectableVariantRequest, "collectable_id">>,
): Promise<CollectableVariant> {
	const response = await api.put<{ data: CollectableVariantDTO }>(
		`/collectable-variants/${id}`,
		data,
	);
	return variantFromDTO(response.data.data);
}

export async function deleteVariant(id: string): Promise<void> {
	await api.delete(`/collectable-variants/${id}`);
}

function variantFromDTO(dto: CollectableVariantDTO): CollectableVariant {
	return {
		id: dto.id,
		collectableId: dto.collectable_id,
		name: dto.name,
		condition: dto.condition,
		edition: dto.edition,
		grading: dto.grading,
		priceOverride: dto.price_override,
		quantity: dto.quantity,
		imageUrl: dto.image_url,
	};
}

/* ---------- Collections ---------- */
export interface CollectionDTO {
	id: string;
	name: string;
	description: string | null;
	image_url: string | null;
	franchise: string | null;
	release_date: string | null;
	collectables_count?: number;
}

export interface Collection {
	id: string;
	name: string;
	description: string | null;
	imageUrl: string | null;
	franchise: string | null;
	releaseDate: string | null;
	collectablesCount: number;
}

export interface CollectionCreateRequest {
	name: string;
	description?: string;
	image_url?: string;
	franchise?: string;
	release_date?: string;
}

export interface CollectionUpdateRequest {
	name?: string;
	description?: string | null;
	image_url?: string | null;
	franchise?: string | null;
	release_date?: string | null;
}

export function collectionFromDTO(dto: CollectionDTO): Collection {
	return {
		id: dto.id,
		name: dto.name,
		description: dto.description,
		imageUrl: dto.image_url,
		franchise: dto.franchise,
		releaseDate: dto.release_date,
		collectablesCount: dto.collectables_count ?? 0,
	};
}

export async function fetchCollections(params?: {
	franchise?: string;
}): Promise<Collection[]> {
	const query = new URLSearchParams();
	if (params?.franchise) query.set("franchise", params.franchise);
	const suffix = query.toString() ? `?${query.toString()}` : "";

	const response = await api.get<{ data: CollectionDTO[] }>(
		`/collections${suffix}`,
	);
	return response.data.data.map(collectionFromDTO);
}

export async function fetchCollectionById(id: string): Promise<Collection> {
	const response = await api.get<{ data: CollectionDTO }>(`/collections/${id}`);
	return collectionFromDTO(response.data.data);
}

export async function createCollection(
	data: CollectionCreateRequest,
): Promise<Collection> {
	const response = await api.post<{ data: CollectionDTO }>(
		"/collections",
		data,
	);
	return collectionFromDTO(response.data.data);
}

export async function updateCollection(
	id: string,
	data: CollectionUpdateRequest,
): Promise<Collection> {
	const response = await api.put<{ data: CollectionDTO }>(
		`/collections/${id}`,
		data,
	);
	return collectionFromDTO(response.data.data);
}

export async function deleteCollection(id: string): Promise<void> {
	await api.delete(`/collections/${id}`);
}

/* ---------- Tags ---------- */
export interface TagDTO {
	id: string;
	name: string;
	shop_id?: string;
	shop?: string;
	created_at?: string | null;
	updated_at?: string | null;
}

export interface Tag {
	id: string;
	name: string;
	shopId: string;
	createdAt: Date;
	updatedAt: Date;
}

export function tagFromDTO(dto: TagDTO): Tag {
	return {
		id: dto.id,
		name: dto.name,
		shopId: dto.shop_id ?? dto.shop ?? "",
		createdAt: dto.created_at ? new Date(dto.created_at) : new Date(),
		updatedAt: dto.updated_at ? new Date(dto.updated_at) : new Date(),
	};
}

export interface TagCreateRequest {
	name: string;
}

export async function fetchShopTags(shopId: string): Promise<Tag[]> {
	const response = await api.get<TagDTO[]>(`/shops/${shopId}/tags`);
	const data = response.data;
	const items = Array.isArray(data)
		? data
		: ((data as any).data ?? (data as any).items ?? []);
	return items.map(tagFromDTO);
}

export async function createTag(
	shopId: string,
	data: TagCreateRequest,
): Promise<Tag> {
	const response = await api.post<{ data: TagDTO }>(
		`/shops/${shopId}/tags`,
		data,
	);
	return tagFromDTO(response.data.data);
}

export async function deleteTag(shopId: string, tagId: string): Promise<void> {
	await api.delete(`/shops/${shopId}/tags/${tagId}`);
}

/* ---------- Collectable Tags ---------- */
export async function fetchCollectableTags(
	collectableId: string,
): Promise<Tag[]> {
	const response = await api.get<{ data: TagDTO[] }>(
		`/collectables/${collectableId}/tags`,
	);
	return response.data.data.map(tagFromDTO);
}

export async function attachTagToCollectable(
	collectableId: string,
	tagId: string,
): Promise<Tag> {
	const response = await api.post<{ data: TagDTO }>(
		`/collectables/${collectableId}/tags`,
		{ tag_id: tagId },
	);
	return tagFromDTO(response.data.data);
}

export async function detachTagFromCollectable(
	collectableId: string,
	tagId: string,
): Promise<void> {
	await api.delete(`/collectables/${collectableId}/tags/${tagId}`);
}

/* ---------- Cart & Wishlist ---------- */
export interface CollectableListEntryDTO {
	id: string;
	collectable_id: string;
	variant_id: string | null;
	quantity: number;
	collectable_name: string;
	collectable_image: string;
	collectable_price: number;
	variant_name: string | null;
	variant_condition: string | null;
	variant_price_override: number | null;
	effective_price: number;
	variant_image: string | null;
}

export interface CollectableListEntry {
	id: string;
	collectableId: string;
	variantId: string | null;
	quantity: number;
	collectableName: string;
	collectableImage: string;
	collectablePrice: number;
	variantName: string | null;
	variantCondition: string | null;
	variantPriceOverride: number | null;
	effectivePrice: number;
	variantImage: string | null;
}

export interface CollectableListResponseDTO {
	id: string;
	user_id: string;
	type: "cart" | "wishlist";
	items: CollectableListEntryDTO[];
	total_items: number;
	total_price: number;
}

export interface CollectableList {
	id: string;
	userId: string;
	type: "cart" | "wishlist";
	items: CollectableListEntry[];
	totalItems: number;
	totalPrice: number;
}

export interface AddListEntryRequest {
	collectable_id: string;
	variant_id?: string | null;
	quantity?: number;
}

export function collectableListEntryFromDTO(
	dto: CollectableListEntryDTO,
): CollectableListEntry {
	return {
		id: dto.id,
		collectableId: dto.collectable_id,
		variantId: dto.variant_id,
		quantity: dto.quantity,
		collectableName: dto.collectable_name,
		collectableImage: dto.collectable_image,
		collectablePrice: dto.collectable_price,
		variantName: dto.variant_name,
		variantCondition: dto.variant_condition,
		variantPriceOverride: dto.variant_price_override,
		effectivePrice: dto.effective_price,
		variantImage: dto.variant_image,
	};
}

export function collectableListFromDTO(
	dto: CollectableListResponseDTO,
): CollectableList {
	return {
		id: dto.id,
		userId: dto.user_id,
		type: dto.type,
		items: dto.items.map(collectableListEntryFromDTO),
		totalItems: dto.total_items,
		totalPrice: dto.total_price,
	};
}

export async function fetchCart(): Promise<CollectableList> {
	const response = await api.get<{ data: CollectableListResponseDTO }>("/cart");
	return collectableListFromDTO(response.data.data);
}

export async function fetchWishlist(): Promise<CollectableList> {
	const response = await api.get<{ data: CollectableListResponseDTO }>(
		"/wishlist",
	);
	return collectableListFromDTO(response.data.data);
}

export async function addToCart(
	data: AddListEntryRequest,
): Promise<CollectableListEntry> {
	const response = await api.post<{ data: CollectableListEntryDTO }>(
		"/cart/items",
		data,
	);
	return collectableListEntryFromDTO(response.data.data);
}

export async function addToWishlist(
	data: AddListEntryRequest,
): Promise<CollectableListEntry> {
	const response = await api.post<{ data: CollectableListEntryDTO }>(
		"/wishlist/items",
		data,
	);
	return collectableListEntryFromDTO(response.data.data);
}

export async function updateCartItem(
	itemId: string,
	quantity: number,
): Promise<CollectableListEntry> {
	const response = await api.put<{ data: CollectableListEntryDTO }>(
		`/cart/items/${itemId}`,
		{ quantity },
	);
	return collectableListEntryFromDTO(response.data.data);
}

export async function updateWishlistItem(
	itemId: string,
	quantity: number,
): Promise<CollectableListEntry> {
	const response = await api.put<{ data: CollectableListEntryDTO }>(
		`/wishlist/items/${itemId}`,
		{ quantity },
	);
	return collectableListEntryFromDTO(response.data.data);
}

export async function removeCartItem(itemId: string): Promise<void> {
	await api.delete(`/cart/items/${itemId}`);
}

export async function removeWishlistItem(itemId: string): Promise<void> {
	await api.delete(`/wishlist/items/${itemId}`);
}

export async function clearCart(): Promise<void> {
	await api.delete("/cart");
}

/* ---------- Impressions ---------- */
export interface ImpressionDTO {
	id: string;
	user_id: string;
	collectable_id: string;
	rating: number;
	content: string | null;
	images: string[];
	reviewer_nickname: string;
	created_at: string;
	collectable_name?: string;
}

export interface Impression {
	id: string;
	userId: string;
	collectableId: string;
	rating: number;
	content: string | null;
	images: string[];
	reviewerNickname: string;
	createdAt: string;
	collectableName?: string;
}

export interface ImpressionRequest {
	rating: number;
	content?: string;
	images?: string[];
}

export function impressionFromDTO(dto: ImpressionDTO): Impression {
	return {
		id: dto.id,
		userId: dto.user_id,
		collectableId: dto.collectable_id,
		rating: dto.rating,
		content: dto.content,
		images: dto.images ?? [],
		reviewerNickname: dto.reviewer_nickname,
		createdAt: dto.created_at,
		collectableName: dto.collectable_name,
	};
}

export async function fetchImpressions(
	collectableId: string,
): Promise<Impression[]> {
	const response = await api.get<{ data: ImpressionDTO[] }>(
		`/collectables/${collectableId}/impressions`,
	);
	return response.data.data.map(impressionFromDTO);
}

export async function fetchMyImpression(
	collectableId: string,
): Promise<Impression | null> {
	try {
		const response = await api.get<{ data: ImpressionDTO }>(
			`/collectables/${collectableId}/impressions/mine`,
		);
		return impressionFromDTO(response.data.data);
	} catch (error) {
		if (axios.isAxiosError(error) && error.response?.status === 404) {
			return null;
		}
		throw error;
	}
}

export async function fetchRecentImpressions(limit = 3): Promise<Impression[]> {
	const response = await api.get<{ data: ImpressionDTO[] }>(
		"/impressions/recent",
		{ params: { limit } },
	);
	return response.data.data.map(impressionFromDTO);
}

export async function createImpression(
	collectableId: string,
	data: ImpressionRequest,
): Promise<Impression> {
	const response = await api.post<{ data: ImpressionDTO }>(
		`/collectables/${collectableId}/impressions`,
		data,
	);
	return impressionFromDTO(response.data.data);
}

export async function updateImpression(
	id: string,
	data: ImpressionRequest,
): Promise<Impression> {
	const response = await api.put<{ data: ImpressionDTO }>(
		`/impressions/${id}`,
		data,
	);
	return impressionFromDTO(response.data.data);
}

export async function deleteImpression(id: string): Promise<void> {
	await api.delete(`/impressions/${id}`);
}

/* ---------- Auth ---------- */
export interface UserDTO {
	id: string;
	name: string;
	nickname: string;
	email?: string;
	shop_id: string | null;
	created_at?: string;
}

export interface User {
	id: string;
	name: string;
	nickname: string;
	email?: string;
	shopId: string | null;
	createdAt?: Date;
}

export function userFromDTO(dto: UserDTO): User {
	return {
		id: dto.id,
		name: dto.name,
		nickname: dto.nickname,
		email: dto.email,
		shopId: dto.shop_id,
		createdAt: dto.created_at ? new Date(dto.created_at) : undefined,
	};
}

export interface AuthResponse {
	message: string;
	data: UserDTO;
}

export interface RegisterRequest {
	email: string;
	password: string;
}

export interface VerifyRequest {
	email: string;
	password: string;
}

export interface RegisterResponse {
	message: string;
	data: { id: string; email: string };
}

export async function register(
	data: RegisterRequest,
): Promise<RegisterResponse> {
	const response = await api.post<RegisterResponse>("/auth/register", data);
	return response.data;
}

export async function verify(data: VerifyRequest): Promise<User> {
	const response = await api.post<AuthResponse>("/auth/verify", data);
	return userFromDTO(response.data.data);
}

export async function registerAndVerify(data: RegisterRequest): Promise<User> {
	// Step 1: Register (creates TempUser)
	await register(data);
	// Step 2: Verify (promotes to User + sets session cookie)
	return verify(data);
}

export async function login(data: {
	email: string;
	password: string;
}): Promise<User> {
	const response = await api.post<AuthResponse>("/auth/login", data);
	return userFromDTO(response.data.data);
}

export async function logout(): Promise<void> {
	await api.post("/auth/logout");
}

export async function fetchMe(): Promise<User> {
	const response = await api.get<{ data: UserDTO }>("/auth/me");
	return userFromDTO(response.data.data);
}

export async function fetchUsers(): Promise<User[]> {
	const response = await api.get<UserDTO[]>("/users");
	const data = response.data;
	const items = Array.isArray(data)
		? data
		: ((data as any).data ?? (data as any).items ?? []);
	return items.map(userFromDTO);
}

/* ---------- Shipping (frete simulado) ---------- */

export interface ShippingQuoteItemRequest {
	collectable_id: string;
	variant_id?: string | null;
	quantity: number;
}

export interface ShippingOption {
	id: string;
	name: string;
	price: number;
	prazo_dias: number;
	prazo_label: string;
	free: boolean;
}

export interface ShippingQuoteAddress {
	street: string;
	neighborhood: string;
	city: string;
	state: string;
	complement: string | null;
}

export interface ShippingQuote {
	cep: string;
	subtotal: number;
	weight_kg: number;
	free_shipping_threshold: number;
	free_shipping_applied: boolean;
	options: ShippingOption[];
	address: ShippingQuoteAddress | null;
}

export async function fetchShippingQuote(data: {
	cep: string;
	items: ShippingQuoteItemRequest[];
}): Promise<ShippingQuote> {
	const response = await api.post<{ data: ShippingQuote }>(
		"/shipping/quote",
		data,
	);
	return response.data.data;
}

/* ---------- Checkout (AbacatePay PIX) ---------- */

export interface CheckoutCustomerRequest {
	name: string;
	email: string;
	tax_id: string;
	cellphone: string;
}

export interface CheckoutAddressRequest {
	zip_code: string;
	street: string;
	number: string;
	neighborhood: string;
	city: string;
	state: string;
	complement?: string;
}

export interface CheckoutCreateRequest {
	customer: CheckoutCustomerRequest;
	address?: CheckoutAddressRequest | null;
	shipping_method: string;
}

export interface CheckoutItem {
	collectable_id: string;
	variant_id: string | null;
	name: string;
	image: string | null;
	unit_price: number;
	quantity: number;
}

export interface CheckoutShipping {
	method: string;
	name: string;
	cep: string;
	price: number;
	prazo_dias: number;
	prazo_label: string;
	address: Record<string, string> | null;
}

export interface CheckoutPix {
	id: string;
	br_code: string | null;
	br_code_base64: string | null;
	expires_at: string | null;
	amount: number;
	status: string | null;
}

export interface CheckoutPayment {
	provider: string;
	id: string | null;
	status: string | null;
}

export type CheckoutStatus = "pending" | "paid" | "expired" | "cancelled";

export interface Checkout {
	id: string;
	status: CheckoutStatus;
	subtotal: number;
	shipping_price: number;
	total: number;
	currency: string;
	items: CheckoutItem[];
	customer: Record<string, string>;
	shipping: CheckoutShipping;
	payment: CheckoutPayment | null;
	pix: CheckoutPix | null;
	paid_at: string | null;
}

export async function createCheckout(
	data: CheckoutCreateRequest,
): Promise<Checkout> {
	const response = await api.post<{ data: Checkout }>("/checkout", data);
	return response.data.data;
}

export async function fetchCheckout(id: string): Promise<Checkout> {
	const response = await api.get<{ data: Checkout }>(`/checkout/${id}`);
	return response.data.data;
}

export async function fetchMyCheckouts(): Promise<Checkout[]> {
	const response = await api.get<{ data: Checkout[] }>("/checkout");
	return response.data.data;
}

export async function simulateCheckoutPayment(id: string): Promise<Checkout> {
	const response = await api.post<{ data: Checkout }>(
		`/checkout/${id}/simulate-payment`,
		{},
	);
	return response.data.data;
}

export async function cancelCheckout(id: string): Promise<Checkout> {
	const response = await api.post<{ data: Checkout }>(
		`/checkout/${id}/cancel`,
		{},
	);
	return response.data.data;
}
