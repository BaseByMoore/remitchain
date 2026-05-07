import {
  Horizon,
  Keypair,
  Networks,
  TransactionBuilder,
  BASE_FEE,
  Operation,
  Asset,
  Memo,
} from '@stellar/stellar-sdk';
import { config } from '../config';

const server = new Horizon.Server(config.horizonUrl);
const networkPassphrase = config.stellarNetwork === 'testnet' ? Networks.TESTNET : Networks.PUBLIC;

export async function fundTestAccount(publicKey: string): Promise<void> {
  const res = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`);
  if (!res.ok) throw new Error('Friendbot funding failed');
}

export async function createAccount(): Promise<{ publicKey: string; secretKey: string }> {
  const keypair = Keypair.random();
  await fundTestAccount(keypair.publicKey());
  return { publicKey: keypair.publicKey(), secretKey: keypair.secret() };
}

export async function getBalance(publicKey: string) {
  const account = await server.loadAccount(publicKey);
  return account.balances;
}

export async function sendPayment(
  senderSecret: string,
  destination: string,
  amount: string,
  assetCode = 'XLM',
  assetIssuer?: string
) {
  const senderKeypair = Keypair.fromSecret(senderSecret);
  const account = await server.loadAccount(senderKeypair.publicKey());
  const asset = assetCode === 'XLM' ? Asset.native() : new Asset(assetCode, assetIssuer!);

  const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase })
    .addOperation(Operation.payment({ destination, asset, amount }))
    .addMemo(Memo.text('remitchain'))
    .setTimeout(30)
    .build();

  tx.sign(senderKeypair);
  const result = await server.submitTransaction(tx);
  return result;
}

export async function pathPayment(
  senderSecret: string,
  destination: string,
  sendAssetCode: string,
  sendAssetIssuer: string | undefined,
  destAssetCode: string,
  destAssetIssuer: string | undefined,
  destAmount: string,
  sendMax: string
) {
  const senderKeypair = Keypair.fromSecret(senderSecret);
  const account = await server.loadAccount(senderKeypair.publicKey());

  const sendAsset = sendAssetCode === 'XLM' ? Asset.native() : new Asset(sendAssetCode, sendAssetIssuer!);
  const destAsset = destAssetCode === 'XLM' ? Asset.native() : new Asset(destAssetCode, destAssetIssuer!);

  const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase })
    .addOperation(
      Operation.pathPaymentStrictReceive({
        sendAsset,
        sendMax,
        destination,
        destAsset,
        destAmount,
        path: [],
      })
    )
    .addMemo(Memo.text('remitchain-path'))
    .setTimeout(30)
    .build();

  tx.sign(senderKeypair);
  const result = await server.submitTransaction(tx);
  return result;
}

export async function getQuote(
  sendAssetCode: string,
  destAssetCode: string,
  amount: string
): Promise<{ estimatedReceive: string; rate: string; path: string[] }> {
  // Simple quote: for testnet XLM-to-XLM just return 1:1 minus a 0.5% fee
  // In production this would call the DEX order book or AMM
  const fee = 0.005;
  const estimated = (parseFloat(amount) * (1 - fee)).toFixed(7);
  return {
    estimatedReceive: estimated,
    rate: (1 - fee).toFixed(4),
    path: sendAssetCode === destAssetCode ? [] : ['XLM'],
  };
}
