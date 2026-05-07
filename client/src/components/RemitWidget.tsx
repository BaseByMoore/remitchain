import { useState } from 'react';
import { api } from '../api';
import { useQuote } from '../hooks/useQuote';

export function RemitWidget() {
  const [senderSecret, setSenderSecret] = useState('');
  const [destination, setDestination] = useState('');
  const [amount, setAmount] = useState('');
  const [sendAsset, setSendAsset] = useState('XLM');
  const [destAsset, setDestAsset] = useState('XLM');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const { quote } = useQuote(sendAsset, destAsset, amount);

  const handleSend = async () => {
    if (!senderSecret || !destination || !amount) {
      setStatus('Fill all fields');
      return;
    }
    setLoading(true);
    setStatus('Sending...');
    try {
      const result = await api.send({ senderSecret, destination, amount, assetCode: sendAsset });
      setStatus(`Sent! Hash: ${result.hash.slice(0, 12)}...`);
    } catch (err: any) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', padding: 20, border: '1px solid #ddd', borderRadius: 8 }}>
      <h2 style={{ marginTop: 0 }}>RemitChain Widget</h2>

      <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Sender Secret Key</label>
      <input
        type="password"
        value={senderSecret}
        onChange={(e) => setSenderSecret(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12, boxSizing: 'border-box' }}
      />

      <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Destination Public Key</label>
      <input
        type="text"
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12, boxSizing: 'border-box' }}
      />

      <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Amount</label>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12, boxSizing: 'border-box' }}
      />

      <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Send Asset</label>
      <select
        value={sendAsset}
        onChange={(e) => setSendAsset(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12 }}
      >
        <option value="XLM">XLM</option>
      </select>

      <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Receive Asset</label>
      <select
        value={destAsset}
        onChange={(e) => setDestAsset(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 12 }}
      >
        <option value="XLM">XLM</option>
      </select>

      {quote && (
        <div style={{ padding: 10, background: '#f9f9f9', marginBottom: 12, borderRadius: 4 }}>
          <div style={{ fontSize: 13 }}>Estimated receive: {quote.estimatedReceive} {destAsset}</div>
          <div style={{ fontSize: 12, color: '#666' }}>Rate: {quote.rate}</div>
        </div>
      )}

      <button
        onClick={handleSend}
        disabled={loading}
        style={{
          width: '100%',
          padding: 12,
          background: loading ? '#ccc' : '#0066ff',
          color: '#fff',
          border: 'none',
          borderRadius: 4,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: 16,
        }}
      >
        {loading ? 'Sending...' : 'Send'}
      </button>

      {status && <div style={{ marginTop: 12, fontSize: 14, color: status.startsWith('Error') ? 'red' : 'green' }}>{status}</div>}
    </div>
  );
}
