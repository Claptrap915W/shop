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

export interface ProductQueryParams {
  category?: string;
  q?: string;
  min?: string;
  max?: string;
  page?: number;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
  status: number | null;
}