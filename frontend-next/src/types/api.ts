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

export interface CheckoutPayload {
  full_name: string;
  email: string;
  phone: string;
  address: string;
  card_number: string;
  card_expiry: string;
  card_cvc: string;
}

export interface CreateOrderResponse {
  order_no: string;
}

export type CheckoutErrorReason =
  | 'card_declined'
  | 'invalid_card_number'
  | 'stock';

export interface CheckoutStockIssue {
  product: string;
  requested: number;
  available: number;
}

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

export interface OrderSummary {
  order_no: string;
  total: string;
  status: OrderStatus;
  created_at: string;
}

export interface OrderItemSnapshot {
  product_name: string;
  color_name: string;
  size: string;
  subtotal: string;
  quantity: number;
  image_url: string | null;
}

export interface OrderPaymentSnapshot {
  transaction_id: string;
  method: string;
  method_display: string;
  card_last_four: string;
  paid_at: string | null;
}

export interface OrderDetail {
  order_no: string;
  total: string;
  status: OrderStatus;
  status_display: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
  items: OrderItemSnapshot[];
  payment: OrderPaymentSnapshot | null;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
  status: number | null;
  conflict?: StockConflictError | null;
  fieldErrors?: Record<string, string[]> | null;
  reason?: CheckoutErrorReason | null;
  stockItems?: CheckoutStockIssue[] | null;
}