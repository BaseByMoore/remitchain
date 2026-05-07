interface Props {
  hash?: string;
  error?: string;
}

export function TransactionStatus({ hash, error }: Props) {
  if (!hash && !error) return null;

  if (error) {
    return <div style={{ color: 'red', fontSize: 13 }}>Error: {error}</div>;
  }

  return (
    <div style={{ fontSize: 13, color: 'green' }}>
      Transaction submitted.{' '}
      <a
        href={`https://stellar.expert/explorer/testnet/tx/${hash}`}
        target="_blank"
        rel="noreferrer"
      >
        View on explorer
      </a>
    </div>
  );
}
