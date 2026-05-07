const BASE = '/api';

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  createAccount: () => post<{ publicKey: string; secretKey: string }>('/create-account', {}),
  getBalance: (publicKey: string) => get<{ balances: { asset_type: string; balance: string }[] }>(`/balance/${publicKey}`),
  getQuote: (sendAsset: string, destAsset: string, amount: string) =>
    post<{ estimatedReceive: string; rate: string; path: string[] }>('/quote', { sendAsset, destAsset, amount }),
  send: (body: {
    senderSecret: string;
    destination: string;
    amount: string;
    assetCode?: string;
  }) => post<{ hash: string }>('/send', body),
};
