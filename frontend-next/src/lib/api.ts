import type {
  ApiResult,
  CategoryNode,
  PaginatedResponse,
  ProductDetail,
  ProductListItem,
  ProductQueryParams,
} from '@/types/api';

export const PRODUCTS_PAGE_SIZE = 6;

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