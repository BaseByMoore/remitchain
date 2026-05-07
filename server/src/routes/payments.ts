import { Router, Request, Response } from 'express';
import {
  createAccount,
  getBalance,
  sendPayment,
  pathPayment,
  getQuote,
} from '../services/stellar';

const router = Router();

router.post('/create-account', async (_req: Request, res: Response) => {
  try {
    const account = await createAccount();
    res.json(account);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/balance/:publicKey', async (req: Request, res: Response) => {
  try {
    const balances = await getBalance(req.params.publicKey);
    res.json({ balances });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/send', async (req: Request, res: Response) => {
  const { senderSecret, destination, amount, assetCode, assetIssuer } = req.body;
  if (!senderSecret || !destination || !amount) {
    return res.status(400).json({ error: 'senderSecret, destination, and amount are required' });
  }
  try {
    const result = await sendPayment(senderSecret, destination, amount, assetCode, assetIssuer);
    res.json({ hash: result.hash });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/quote', async (req: Request, res: Response) => {
  const { sendAsset = 'XLM', destAsset = 'XLM', amount } = req.body;
  if (!amount) return res.status(400).json({ error: 'amount is required' });
  try {
    const quote = await getQuote(sendAsset, destAsset, amount);
    res.json(quote);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/path-payment', async (req: Request, res: Response) => {
  const {
    senderSecret,
    destination,
    sendAssetCode = 'XLM',
    sendAssetIssuer,
    destAssetCode = 'XLM',
    destAssetIssuer,
    destAmount,
    sendMax,
  } = req.body;

  if (!senderSecret || !destination || !destAmount || !sendMax) {
    return res.status(400).json({ error: 'senderSecret, destination, destAmount, sendMax are required' });
  }

  try {
    const result = await pathPayment(
      senderSecret,
      destination,
      sendAssetCode,
      sendAssetIssuer,
      destAssetCode,
      destAssetIssuer,
      destAmount,
      sendMax
    );
    res.json({ hash: result.hash });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
