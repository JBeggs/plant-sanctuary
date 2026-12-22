/**
 * API Client unit tests for Plant Sanctuary
 * Uses mocked fetch; aligns with Django API response shapes
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authApi, apiClient, ecommerceApi, newsApi } from './api';

const API_BASE = 'http://localhost:8000/api';
const COMPANY_SLUG = 'plant-sanctuary';

function createMockResponse(body: any, ok = true, status = ok ? 200 : 400) {
  return {
    ok,
    status,
    statusText: ok ? 'OK' : 'Bad Request',
    url: `${API_BASE}/auth/login/`,
    headers: {
      get: (name: string) => (name === 'content-type' ? 'application/json' : null),
    },
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as unknown as Response;
}

describe('authApi', () => {
  beforeEach(() => {
    authApi.logout();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('login', () => {
    it('POSTs to /auth/login/ with username, password, company_slug', async () => {
      const mockResponse = {
        access: 'new-access',
        refresh: 'new-refresh',
        user: { id: '1', username: 'testuser' },
        company: { id: 'company-1', name: 'Plant Sanctuary' },
      };
      const fetchMock = vi.fn().mockResolvedValue(createMockResponse(mockResponse));
      vi.stubGlobal('fetch', fetchMock);

      const result = await authApi.login('testuser', 'testpass');

      expect(fetchMock).toHaveBeenCalledWith(
        `${API_BASE}/auth/login/`,
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            username: 'testuser',
            password: 'testpass',
            company_slug: COMPANY_SLUG,
          }),
        })
      );
      expect(result.access).toBe('new-access');
      expect(result.refresh).toBe('new-refresh');
      expect(apiClient.getToken()).toBe('new-access');
      expect(apiClient.getRefreshToken()).toBe('new-refresh');
      expect(apiClient.getCompanyId()).toBe('company-1');
    });

    it('throws on non-200 response', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
        createMockResponse({ error: 'Invalid credentials' }, false)
      ));

      await expect(authApi.login('bad', 'bad')).rejects.toThrow();
    });
  });

  describe('register', () => {
    it('POSTs to /auth/register/ and sets tokens.access, tokens.refresh, company.id', async () => {
      const mockResponse = {
        tokens: { access: 'reg-access', refresh: 'reg-refresh' },
        user: { id: '2', email: 'new@test.com' },
        company: { id: 'company-1', name: 'Plant Sanctuary' },
      };
      const fetchMock = vi.fn().mockResolvedValue(createMockResponse(mockResponse));
      vi.stubGlobal('fetch', fetchMock);

      await authApi.register({
        email: 'new@test.com',
        password: 'pass123',
        password_confirm: 'pass123',
        first_name: 'Test',
        last_name: 'User',
        phone: '+27821234567',
      });

      expect(fetchMock).toHaveBeenCalledWith(
        `${API_BASE}/auth/register/`,
        expect.objectContaining({
          method: 'POST',
        }),
      )
      const postInit = fetchMock.mock.calls[0]?.[1] as RequestInit
      const parsed = JSON.parse(String(postInit.body)) as Record<string, string>
      expect(parsed.email).toBe('new@test.com')
      expect(parsed.first_name).toBe('Test')
      expect(parsed.last_name).toBe('User')
      expect(parsed.phone).toBe('+27821234567')
      expect(parsed.company_slug).toBe(COMPANY_SLUG)
      expect(apiClient.getToken()).toBe('reg-access');
      expect(apiClient.getRefreshToken()).toBe('reg-refresh');
      expect(apiClient.getCompanyId()).toBe('company-1');
    });
  });


  describe('checkRegistrationEmail', () => {
    it('POSTs to /auth/check-registration-email/ with normalized email and company_slug', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        createMockResponse({ status: 'existing_can_link' }),
      )
      vi.stubGlobal('fetch', fetchMock)

      const result = await authApi.checkRegistrationEmail('User@Test.COM')

      expect(fetchMock).toHaveBeenCalledWith(
        `${API_BASE}/auth/check-registration-email/`,
        expect.objectContaining({ method: 'POST' }),
      )
      const postInit = fetchMock.mock.calls[0]?.[1] as RequestInit
      const parsed = JSON.parse(String(postInit.body)) as Record<string, unknown>
      expect(parsed.email).toBe('user@test.com')
      expect(parsed.company_slug).toBe(COMPANY_SLUG)
      expect(parsed.linkable).toBe(true)
      expect(result.status).toBe('existing_can_link')
    })

    it('passes linkable: false when requested', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        createMockResponse({ status: 'existing_no_link' }),
      )
      vi.stubGlobal('fetch', fetchMock)

      await authApi.checkRegistrationEmail('biz@test.com', { linkable: false })

      const postInit = fetchMock.mock.calls[0]?.[1] as RequestInit
      const parsed = JSON.parse(String(postInit.body)) as Record<string, unknown>
      expect(parsed.linkable).toBe(false)
    })
  })

  describe('linkTenantAccount', () => {
    it('POSTs to /auth/link-tenant/ and sets tokens on success', async () => {
      const mockResponse = {
        tokens: { access: 'link-access', refresh: 'link-refresh' },
        user: { id: '3', email: 'linked@test.com' },
        company: { id: 'company-1', name: 'Store' },
        account_linked: true,
      }
      const fetchMock = vi.fn().mockResolvedValue(createMockResponse(mockResponse))
      vi.stubGlobal('fetch', fetchMock)

      const result = await authApi.linkTenantAccount({
        email: 'Linked@Test.COM',
        password: 'secret',
      })

      expect(fetchMock).toHaveBeenCalledWith(
        `${API_BASE}/auth/link-tenant/`,
        expect.objectContaining({ method: 'POST' }),
      )
      const postInit = fetchMock.mock.calls[0]?.[1] as RequestInit
      const parsed = JSON.parse(String(postInit.body)) as Record<string, string>
      expect(parsed.email).toBe('linked@test.com')
      expect(parsed.password).toBe('secret')
      expect(parsed.company_slug).toBe(COMPANY_SLUG)
      expect(apiClient.getToken()).toBe('link-access')
      expect(result.account_linked).toBe(true)
    })
  })

  describe('logout', () => {
    it('clears token, refresh token, and company id', async () => {
      const mockResponse = {
        access: 'tok',
        refresh: 'ref',
        user: {},
        company: { id: 'c1' },
      };
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createMockResponse(mockResponse)));

      await authApi.login('u', 'p');
      expect(apiClient.getToken()).toBeTruthy();
      authApi.logout();
      expect(apiClient.getToken()).toBeNull();
      expect(apiClient.getRefreshToken()).toBeNull();
      expect(apiClient.getCompanyId()).toBeNull();
    });
  });
});

describe('apiClient', () => {
  beforeEach(() => {
    authApi.logout();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('request headers', () => {
    it('adds Authorization Bearer and X-Company-Id when authenticated', async () => {
      const loginResponse = {
        access: 'my-token',
        refresh: 'my-refresh',
        user: {},
        company: { id: 'company-123' },
      };
      const fetchMock = vi.fn()
        .mockResolvedValueOnce(createMockResponse(loginResponse))
        .mockResolvedValueOnce(createMockResponse({ data: [] }));
      vi.stubGlobal('fetch', fetchMock);

      await authApi.login('u', 'p');
      await apiClient.get('/v1/products/');

      const getCall = fetchMock.mock.calls.find((c: [string, RequestInit]) =>
        c[0].includes('/v1/products/')
      );
      expect(getCall).toBeDefined();
      expect(getCall[1].headers).toMatchObject(
        expect.objectContaining({
          Authorization: 'Bearer my-token',
          'X-Company-Id': 'company-123',
        })
      );
    });
  });
});

describe('ecommerceApi checkout', () => {
  beforeEach(() => {
    authApi.logout();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('getByNumber requests sync_payment when asked', async () => {
    const fetchMock = vi.fn().mockResolvedValue(createMockResponse({ order_number: 'PS-9' }));
    vi.stubGlobal('fetch', fetchMock);

    await ecommerceApi.orders.getByNumber('PS-9', { syncPayment: true });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE}/v1/orders/number/PS-9/?sync_payment=1`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('createCheckout POSTs Yoco return URLs', async () => {
    const fetchMock = vi.fn().mockResolvedValue(createMockResponse({ redirectUrl: 'https://pay.yoco.com/x' }));
    vi.stubGlobal('fetch', fetchMock);

    await ecommerceApi.payments.createCheckout('order-uuid', {
      success_url: 'https://plant-sanctuary.vercel.app/checkout/success?orderId=PS-1',
      cancel_url: 'https://plant-sanctuary.vercel.app/checkout?cancelled=1',
      failure_url: 'https://plant-sanctuary.vercel.app/checkout/success?orderId=PS-1&payment=failed',
    });

    const postInit = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const parsed = JSON.parse(String(postInit.body)) as Record<string, string>;
    expect(parsed.order_id).toBe('order-uuid');
    expect(parsed.success_url).toContain('orderId=PS-1');
    expect(parsed.cancel_url).toContain('checkout?cancelled=1');
  });
});

describe('newsApi.pageHeroes', () => {
  beforeEach(() => {
    authApi.logout();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('list GETs /news/page-heroes/', async () => {
    const fetchMock = vi.fn().mockResolvedValue(createMockResponse({ results: [] }));
    vi.stubGlobal('fetch', fetchMock);

    await newsApi.pageHeroes.list();

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE}/news/page-heroes/`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('listForPage encodes page_slug query', async () => {
    const fetchMock = vi.fn().mockResolvedValue(createMockResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await newsApi.pageHeroes.listForPage('home');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE}/news/page-heroes/?page_slug=home`,
      expect.objectContaining({ method: 'GET' }),
    );
  });
});
