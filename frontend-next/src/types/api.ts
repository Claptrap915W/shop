export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CategoryBrief {
  id: number;
  name: string;
  slug: string;
}

export interface CategoryChild {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  sub_product_count: number;
}

export interface CategoryNode {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  total_product_count: number;
  children: CategoryChild[];
}

export interface ProductListItem {
  id: number;
  name: string;
  slug: string;
  base_price: string;
  image: string | null;
  category: CategoryBrief | null;
}

export interface ProductColor {
  id: number;
  name: string;
  slug: string;
  hex_code: string;
}

export interface ProductImage {
  id: number;
  image: string;
  alt_text: string;
  display_order: number;
  color: ProductColor | null;
}

export interface ProductVariant {
  id: number;
  sku: string;
  color: ProductColor;
  size: string;
  price: string;
  stock: number;
  in_stock: boolean;
}

export interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  base_price: string;
  image: string | null;
  category: CategoryBrief | null;
  variants: ProductVariant[];
  images: ProductImage[];
  current_variant: ProductVariant | null;
  current_color_variants: ProductVariant[];
}

export interface ProductQueryParams {
  category?: string;
  q?: string;
  min?: string;
  max?: string;
  page?: number;
}

export interface CartItemColor {
  id: number;
  name: string;
  slug: string;
}

export interface CartItem {
  variant_id: number;
  product_name: string;
  sku: string;
  size: string;
  color: CartItemColor | null;
  quantity: number;
  price: string;
  subtotal: string;
  image: string | null;
}

export interface CartResponse {
  items: CartItem[];
  total_quantity: number;
  total_price: string;
}

export interface CartMutationResponse {
  variant_id: number;
  quantity: number;
}

export interface StockConflictError {
  detail: string;
  available: number;
  requested: number;
}

export type VipLevel = 'normal' | 'silver' | 'gold' | 'diamond';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  phone: string;
  address: string;
  points: number;
  vip_level: VipLevel;
  vip_level_display: string;
  favourites_count: number;
}

export interface AuthUserBrief {
  id: number;
  username: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password1: string;
  password2: string;
}

export interface ToggleFavouriteResponse {
  status: 'added' | 'removed';
  product_id: number;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
  status: number | null;
  conflict?: StockConflictError | null;
  fieldErrors?: Record<string, string[]> | null;
}