import type {
  ApiResult,
  AuthUserBrief,
  CartMutationResponse,
  CartResponse,
  CategoryNode,
  CheckoutErrorReason,
  CheckoutPayload,
  CheckoutStockIssue,
  CreateOrderResponse,
  LoginPayload,
  OrderDetail,
  OrderSummary,
  PaginatedResponse,
  ProductDetail,
  ProductListItem,
  ProductQueryParams,
  RegisterPayload,
  StockConflictError,
  ToggleFavouriteResponse,
  UserProfile,
} from '@/types/api';

export const PRODUCTS_PAGE_SIZE = 6;
export const ORDERS_PAGE_SIZE = 6;

export const DJANGO_API_ORIGIN = (
  process.env.DJANGO_API_ORIGIN ?? 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return '';
  }
  return DJANGO_API_ORIGIN;
}

export function toProxyMediaPath(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('/media/')) return url;

  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith('/media/')) {
      return parsed.pathname;
    }
    return url;
  } catch {
    return null;
  }
}

export function formatPrice(price: string | number): string {
  const numeric = typeof price === 'number' ? price : Number(price);
  if (Number.isNaN(numeric)) {
    return `HK$ ${price}`;
  }
  return `HK$ ${numeric.toLocaleString('en-HK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const ORDER_DATE_FORMATTER = new Intl.DateTimeFormat('zh-HK', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

export function formatDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return ORDER_DATE_FORMATTER.format(parsed);
}

export function toOrdersHref(page = 1): string {
  if (Number.isInteger(page) && page > 1) {
    return `/orders?page=${page}`;
  }
  return '/orders';
}

export function buildProductQueryString(params: ProductQueryParams): string {
  const search = new URLSearchParams();

  const category = params.category?.trim();
  if (category) search.set('category', category);

  const q = params.q?.trim();
  if (q) search.set('q', q);

  const min = params.min?.trim();
  if (min) search.set('min', min);

  const max = params.max?.trim();
  if (max) search.set('max', max);

  if (params.page && Number.isInteger(params.page) && params.page > 1) {
    search.set('page', String(params.page));
  }

  return search.toString();
}

export function toProductsHref(params: ProductQueryParams = {}): string {
  const query = buildProductQueryString(params);
  return query ? `/products?${query}` : '/products';
}

async function fetchApi<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  const url = `${getApiBaseUrl()}${path}`;
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      ...init,
    });

    if (!res.ok) {
      return {
        data: null,
        error: `API ${res.status}: ${res.statusText}`,
        status: res.status,
      };
    }

    const data = (await res.json()) as T;
    return { data, error: null, status: res.status };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to connect to API',
      status: null,
    };
  }
}

export async function fetchProducts(
  params: ProductQueryParams = {},
): Promise<ApiResult<PaginatedResponse<ProductListItem>>> {
  const query = buildProductQueryString(params);
  const path = query ? `/api/v1/products/?${query}` : '/api/v1/products/';
  return fetchApi<PaginatedResponse<ProductListItem>>(path);
}

export async function fetchCategories(): Promise<ApiResult<CategoryNode[]>> {
  return fetchApi<CategoryNode[]>('/api/v1/categories/');
}

export async function fetchProductDetail(
  slug: string,
): Promise<ApiResult<ProductDetail>> {
  return fetchApi<ProductDetail>(
    `/api/v1/products/${encodeURIComponent(slug)}/`,
  );
}

interface SessionRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseStockConflict(body: unknown): StockConflictError | null {
  if (
    isRecord(body) &&
    typeof body.detail === 'string' &&
    typeof body.available === 'number' &&
    typeof body.requested === 'number'
  ) {
    return {
      detail: body.detail,
      available: body.available,
      requested: body.requested,
    };
  }
  return null;
}

function parseCheckoutReason(body: unknown): CheckoutErrorReason | null {
  if (!isRecord(body)) {
    return null;
  }
  if (
    body.reason === 'card_declined' ||
    body.reason === 'invalid_card_number' ||
    body.reason === 'stock'
  ) {
    return body.reason;
  }
  return null;
}

function parseCheckoutStockItems(body: unknown): CheckoutStockIssue[] | null {
  if (
    !isRecord(body) ||
    body.reason !== 'stock' ||
    !Array.isArray(body.items)
  ) {
    return null;
  }

  const issues: CheckoutStockIssue[] = [];
  for (const item of body.items) {
    if (
      isRecord(item) &&
      typeof item.product === 'string' &&
      typeof item.requested === 'number' &&
      typeof item.available === 'number'
    ) {
      issues.push({
        product: item.product,
        requested: item.requested,
        available: item.available,
      });
    }
  }

  return issues.length > 0 ? issues : null;
}

function extractFieldErrorMap(
  source: Record<string, unknown>,
  skipKeys: ReadonlySet<string>,
): Record<string, string[]> | null {
  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(source)) {
    if (skipKeys.has(key)) {
      continue;
    }
    if (Array.isArray(value)) {
      const messages = value.filter(
        (item): item is string => typeof item === 'string' && item.length > 0,
      );
      if (messages.length > 0) {
        result[key] = messages;
      }
    } else if (typeof value === 'string' && value.length > 0) {
      result[key] = [value];
    }
  }

  return Object.keys(result).length > 0 ? result : null;
}

const RESERVED_ERROR_KEYS = new Set(['detail', 'reason', 'items']);
const EMPTY_KEY_SET = new Set<string>();

function parseFieldErrors(body: unknown): Record<string, string[]> | null {
  if (!isRecord(body)) {
    return null;
  }

  if (isRecord(body.detail)) {
    return extractFieldErrorMap(body.detail, EMPTY_KEY_SET);
  }

  return extractFieldErrorMap(body, RESERVED_ERROR_KEYS);
}

function getCsrfTokenFromCookie(): string {
  if (typeof document === 'undefined') {
    return '';
  }
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

let csrfRequestPromise: Promise<string> | null = null;

async function ensureCsrfToken(): Promise<string> {
  const existing = getCsrfTokenFromCookie();
  if (existing) {
    return existing;
  }
  if (typeof window === 'undefined') {
    return '';
  }

  if (!csrfRequestPromise) {
    csrfRequestPromise = fetch(`${getApiBaseUrl()}/api/v1/csrf/`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    })
      .then(() => getCsrfTokenFromCookie())
      .catch(() => '')
      .finally(() => {
        csrfRequestPromise = null;
      });
  }

  return csrfRequestPromise;
}

async function fetchSessionApi<T>(
  path: string,
  options?: SessionRequestOptions,
): Promise<ApiResult<T>> {
  const method = options?.method ?? 'GET';
  const headers: Record<string, string> = {};

  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (method !== 'GET') {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers['X-CSRFToken'] = csrfToken;
    }
  }

  const url = `${getApiBaseUrl()}${path}`;
  try {
    const res = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      cache: 'no-store',
      signal: options?.signal,
      body:
        options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    if (!res.ok) {
      const rawText = await res.text();
      let parsedBody: unknown = null;
      if (rawText) {
        try {
          parsedBody = JSON.parse(rawText) as unknown;
        } catch {
          parsedBody = null;
        }
      }

      const conflict =
        res.status === 409 ? parseStockConflict(parsedBody) : null;
      const reason = parseCheckoutReason(parsedBody);
      const stockItems =
        res.status === 409 ? parseCheckoutStockItems(parsedBody) : null;
      const fieldErrors =
        res.status === 400 ? parseFieldErrors(parsedBody) : null;

      let error: string;
      if (conflict) {
        error = `庫存僅剩 ${conflict.available} 件`;
      } else if (res.status === 409 && stockItems && stockItems.length > 0) {
        error = '部分商品庫存不足，請返回購物車調整數量後再試。';
      } else if (reason === 'card_declined') {
        if (fieldErrors?.card_expiry?.length || fieldErrors?.card_cvc?.length) {
          error = '信用卡有效期限或安全碼有誤，請重新確認。';
        } else {
          error =
            '信用卡交易遭發卡銀行拒絕，購物車商品已為你保留，請更換其他卡號後再試。';
        }
      } else if (reason === 'invalid_card_number') {
        error = '信用卡卡號格式不正確，請輸入 13 至 19 位數字卡號。';
      } else if (
        isRecord(parsedBody) &&
        typeof parsedBody.detail === 'string'
      ) {
        error = parsedBody.detail;
      } else if (fieldErrors) {
        error =
          fieldErrors.__all__?.[0] ??
          fieldErrors.non_field_errors?.[0] ??
          '請檢查表單欄位輸入內容';
      } else {
        error = `API ${res.status}: ${res.statusText}`;
      }

      return {
        data: null,
        error,
        status: res.status,
        conflict,
        fieldErrors,
        reason,
        stockItems,
      };
    }

    if (res.status === 204) {
      return {
        data: null,
        error: null,
        status: 204,
        conflict: null,
        fieldErrors: null,
        reason: null,
        stockItems: null,
      };
    }

    const rawText = await res.text();
    if (!rawText) {
      return {
        data: null,
        error: null,
        status: res.status,
        conflict: null,
        fieldErrors: null,
        reason: null,
        stockItems: null,
      };
    }

    const data = JSON.parse(rawText) as T;
    return {
      data,
      error: null,
      status: res.status,
      conflict: null,
      fieldErrors: null,
      reason: null,
      stockItems: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to connect to API',
      status: null,
      conflict: null,
      fieldErrors: null,
      reason: null,
      stockItems: null,
    };
  }
}

export async function fetchCart(): Promise<ApiResult<CartResponse>> {
  return fetchSessionApi<CartResponse>('/api/v1/cart/');
}

export async function addToCart(
  variantId: number,
  quantity = 1,
): Promise<ApiResult<CartMutationResponse>> {
  return fetchSessionApi<CartMutationResponse>('/api/v1/cart/items/', {
    method: 'POST',
    body: { variant_id: variantId, quantity },
  });
}

export async function updateCartItem(
  variantId: number,
  quantity: number,
): Promise<ApiResult<CartMutationResponse>> {
  return fetchSessionApi<CartMutationResponse>(
    `/api/v1/cart/items/${encodeURIComponent(String(variantId))}/`,
    {
      method: 'PATCH',
      body: { quantity },
    },
  );
}

export async function removeCartItem(
  variantId: number,
): Promise<ApiResult<null>> {
  return fetchSessionApi<null>(
    `/api/v1/cart/items/${encodeURIComponent(String(variantId))}/`,
    {
      method: 'DELETE',
    },
  );
}

export async function fetchProfile(): Promise<ApiResult<UserProfile>> {
  return fetchSessionApi<UserProfile>('/api/v1/profile/');
}

export async function loginUser(
  payload: LoginPayload,
): Promise<ApiResult<AuthUserBrief>> {
  return fetchSessionApi<AuthUserBrief>('/api/v1/auth/login/', {
    method: 'POST',
    body: payload,
  });
}

export async function registerUser(
  payload: RegisterPayload,
): Promise<ApiResult<AuthUserBrief>> {
  return fetchSessionApi<AuthUserBrief>('/api/v1/auth/register/', {
    method: 'POST',
    body: payload,
  });
}

export async function logoutUser(): Promise<ApiResult<{ detail: string }>> {
  return fetchSessionApi<{ detail: string }>('/api/v1/auth/logout/', {
    method: 'POST',
  });
}

export async function fetchFavourites(): Promise<
  ApiResult<ProductListItem[]>
> {
  return fetchSessionApi<ProductListItem[]>('/api/v1/favourites/');
}

export async function toggleFavourite(
  productId: number,
): Promise<ApiResult<ToggleFavouriteResponse>> {
  return fetchSessionApi<ToggleFavouriteResponse>(
    `/api/v1/favourites/${encodeURIComponent(String(productId))}/`,
    {
      method: 'POST',
    },
  );
}

export async function placeOrder(
  payload: CheckoutPayload,
): Promise<ApiResult<CreateOrderResponse>> {
  return fetchSessionApi<CreateOrderResponse>('/api/v1/orders/', {
    method: 'POST',
    body: payload,
  });
}

export async function fetchOrders(
  page = 1,
  signal?: AbortSignal,
): Promise<ApiResult<PaginatedResponse<OrderSummary>>> {
  const path =
    Number.isInteger(page) && page > 1
      ? `/api/v1/orders/?page=${page}`
      : '/api/v1/orders/';
  return fetchSessionApi<PaginatedResponse<OrderSummary>>(path, { signal });
}

export async function fetchOrderDetail(
  orderNo: string,
  signal?: AbortSignal,
): Promise<ApiResult<OrderDetail>> {
  return fetchSessionApi<OrderDetail>(
    `/api/v1/orders/${encodeURIComponent(orderNo)}/`,
    { signal },
  );
}