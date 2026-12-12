/**
 * Typed API client for Tuite backend.
 * Handles authentication headers and base URL configuration.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface FetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

class ApiClient {
  private accessToken: string | null = null;
  private onUnauthorized: (() => Promise<boolean>) | null = null;

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  // AuthProvider registers this to silently refresh the access token on 401.
  // Returns true if a new token was obtained, false if the session is dead.
  setOnUnauthorized(cb: (() => Promise<boolean>) | null) {
    this.onUnauthorized = cb;
  }

  async fetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
    const { body, headers: customHeaders, ...rest } = options;

    const buildHeaders = (): Record<string, string> => {
      const h: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(customHeaders as Record<string, string>),
      };
      if (this.accessToken) h['Authorization'] = `Bearer ${this.accessToken}`;
      return h;
    };

    const rawBody = body ? JSON.stringify(body) : undefined;

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: buildHeaders(),
      body: rawBody,
    });

    // On 401, attempt a silent token refresh and retry once.
    if (response.status === 401 && this.onUnauthorized && !options.headers) {
      const refreshed = await this.onUnauthorized();
      if (refreshed) {
        const retry = await fetch(`${API_BASE_URL}${path}`, {
          ...rest,
          headers: buildHeaders(),
          body: rawBody,
        });
        if (retry.ok) {
          if (retry.status === 204) return undefined as T;
          return retry.json();
        }
        const retryError = await retry.json().catch(() => ({ detail: 'Unknown error' }));
        throw new ApiError(retry.status, retryError.message ?? retryError.detail ?? 'Request failed', retryError);
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      // NestJS validation pipe returns { message: string | string[] }
      let errorMessage = 'Request failed';
      if (error.detail) {
        errorMessage = error.detail;
      } else if (Array.isArray(error.message)) {
        errorMessage = error.message.join('. ');
      } else if (error.message) {
        errorMessage = error.message;
      }
      throw new ApiError(response.status, errorMessage, error);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  get<T>(path: string) {
    return this.fetch<T>(path, { method: 'GET' });
  }

  post<T>(path: string, body?: unknown) {
    return this.fetch<T>(path, { method: 'POST', body });
  }

  patch<T>(path: string, body?: unknown) {
    return this.fetch<T>(path, { method: 'PATCH', body });
  }

  delete<T>(path: string) {
    return this.fetch<T>(path, { method: 'DELETE' });
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Singleton API client instance
export const api = new ApiClient();
