/* How many markets Nado has open, read in the visitor's browser. No key or cookie is sent.
   Nado sees the visitor's IP address, which the footer says. If it cannot be read, the page shows no number. */
const SYMBOLS = 'https://gateway.prod.nado.xyz/v1/query?type=symbols';

interface Market {
  type: string;
  symbol: string;
  trading_status: string;
}

export const markets = async (): Promise<{ futures: number; spot: number }> => {
  const res = await fetch(SYMBOLS, { signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!res.ok) throw new Error(`Nado answered ${res.status}`);
  const answer = (await res.json()) as { data: { symbols: Record<string, Market> } };
  // Nado also lists markets that are closed, being removed or not open yet. NLP is the vault's own token
  const open = Object.values(answer.data.symbols).filter((m) => m.trading_status === 'live' && m.symbol !== 'NLP');
  const futures = open.filter((m) => m.type === 'perp').length;
  const spot = open.filter((m) => m.type === 'spot').length;
  if (!futures || !spot) throw new Error('Nado sent no markets');
  return { futures, spot };
};
