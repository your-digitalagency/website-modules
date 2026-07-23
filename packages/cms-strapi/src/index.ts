export const strapiDefaultLocale = "cs";

export type StrapiLocale = typeof strapiDefaultLocale | (string & {});

export type StrapiEntity<T extends Record<string, unknown>> = T & {
  id: number;
  documentId: string;
  locale?: string;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string | null;
};

export type StrapiContentEntry<T extends Record<string, unknown>> = Omit<T, "id"> & {
  id: string;
  strapiId: number;
  documentId: string;
  locale?: string;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string | null;
};

export type StrapiListResponse<T extends Record<string, unknown>> = {
  data: Array<StrapiEntity<T>>;
  meta: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
};

export type StrapiSingleResponse<T extends Record<string, unknown>> = {
  data: StrapiEntity<T> | null;
  meta: Record<string, unknown>;
};

export type StrapiQueryValue =
  | boolean
  | number
  | string
  | Array<boolean | number | string>
  | { [key: string]: StrapiQueryValue };

export type StrapiQueryParams = {
  locale?: StrapiLocale;
  populate?: StrapiQueryValue;
  filters?: StrapiQueryValue;
  fields?: string[];
  sort?: string | string[];
  pagination?: StrapiQueryValue;
  status?: "draft" | "published";
  publicationState?: "live" | "preview";
};

export type StrapiRequestOptions = {
  baseUrl: string;
  contentType: string;
  params?: StrapiQueryParams;
};

const trimSlashes = (value: string) => value.replace(/^\/+|\/+$/g, "");

const appendParam = (search: URLSearchParams, key: string, value: StrapiQueryValue) => {
  if (Array.isArray(value)) {
    value.forEach((item, index) => search.append(`${key}[${index}]`, String(item)));
    return;
  }

  if (typeof value === "object") {
    Object.entries(value).forEach(([childKey, childValue]) => appendParam(search, `${key}[${childKey}]`, childValue));
    return;
  }

  search.append(key, String(value));
};

export const toStrapiApiBaseUrl = (baseUrl: string) => {
  const url = new URL(baseUrl);
  const path = trimSlashes(url.pathname);
  url.pathname = path.endsWith("api") ? `/${path}` : `/${path ? `${path}/` : ""}api`;
  return url.toString().replace(/\/$/, "");
};

export const buildStrapiUrl = ({ baseUrl, contentType, params = {} }: StrapiRequestOptions) => {
  const url = new URL(`${toStrapiApiBaseUrl(baseUrl)}/${trimSlashes(contentType)}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      appendParam(url.searchParams, key, value);
    }
  });

  return url.toString();
};

export const createStrapiHeaders = (token?: string): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const toStrapiEntry = <T extends Record<string, unknown>>(value: unknown): StrapiContentEntry<T> => {
  if (!isRecord(value) || typeof value.id !== "number") {
    throw new Error("Strapi entry must include a numeric id");
  }

  const documentId = typeof value.documentId === "string" ? value.documentId : String(value.id);
  const { id: strapiId, ...entry } = value;
  return { ...(entry as Omit<T, "id">), id: documentId, strapiId, documentId };
};

export const fetchStrapiCollection = async <T extends Record<string, unknown>>({
  baseUrl,
  contentType,
  params,
  token
}: StrapiRequestOptions & { token?: string }): Promise<Array<StrapiContentEntry<T>>> => {
  const response = await fetch(buildStrapiUrl({ baseUrl, contentType, params }), {
    headers: createStrapiHeaders(token)
  });

  if (!response.ok) {
    throw new Error(`Strapi request failed: ${response.status} ${response.statusText}`);
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error("Strapi response must be a JSON object");
  }

  if (Array.isArray(payload.data)) {
    return payload.data.map(toStrapiEntry<T>);
  }

  return payload.data === null || payload.data === undefined ? [] : [toStrapiEntry<T>(payload.data)];
};
