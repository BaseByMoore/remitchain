import { useState, useEffect } from 'react';
import { api } from '../api';

export function useQuote(sendAsset: string, destAsset: string, amount: string) {
  const [quote, setQuote] = useState<{ estimatedReceive: string; rate: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!amount || parseFloat(amount) <= 0) {
      setQuote(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const q = await api.getQuote(sendAsset, destAsset, amount);
        setQuote(q);
      } catch {
        setQuote(null);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [sendAsset, destAsset, amount]);

  return { quote, loading };
}
