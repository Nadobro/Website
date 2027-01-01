# The page, section by section, and where everything comes from

One page. Its content follows the old site, <https://nadobro.org/> (owner, 1 January 2027: keep that content, make it better, and do not lean so much on text-to-trade). Colours, typefaces, pills, card corners and the light behind the headline are measured from <https://nadobro.replit.app/>. The layout and rhythm follow <https://koto.trade/>; its words, code and pictures are not used. Every word is in `index.html`, and each fact is said once.

| Section | What it is for | What moves |
| --- | --- | --- |
| First screen | What Nadobro is, the Bro Chat launch film, and what Bro Chat checks | The film, silent until "Watch with sound" is pressed |
| Trade more than crypto | What can be traded, counted live, with each market's logo | Two rows of logos, one each way |
| $3,000,000+ | What has been traded | The digits roll once |
| Who to follow, what you hold, when to look | What the film does not show: Copy Trading, Portfolio and Alerts, on three screens of the bot | The messages arrive once, one after the other |
| Strategies built by traders, for traders | What each of the six bots does, and what a run leaves behind: one gain and two losses | That bot's rules on an invented price. The page says so. The cards are dealt once |
| Nado Vault | Nado's NLP vault | Nothing |
| Your wallet keys stay yours | What the trading key can and can't do, and what can go wrong | The icons are drawn once |
| Your first trade | How to start, with test money first if you like, typing a trade, and the technical specifications | The line above the three steps |
| Your trading bro for life | The way into the bot | The words light up as you scroll |

The round button beside the market count stops everything that moves by itself, the film too. Nothing moves for visitors who ask their device for less motion, and the page reads in full without JavaScript.

## Claims

The app's code is the source of truth, not the GitBook docs and not the old site. Paths are in `Nadobro/Nadobro_bot`, under `src/nadobro/`. Checked on 31 December 2026 and 1 January 2027, at `c3db3de`. When one of these changes in the bot, change the page.

| The page says | Source |
| --- | --- |
| How many futures and spot markets are open | Counted live from Nado's public `query?type=symbols`: the ones marked `live`, without the vault token NLP. 74 and 12 on 1 January 2027, and Nado's own markets page listed 74 futures that day. No number is shown when Nado does not answer |
| The 44 markets in the rows | All `live` in the same list on 1 January 2027. Euro, pound and yen are left out: Nado only takes orders that close a position there |
| $3,000,000+ traded, 2,176+ transactions, $131k+ in the vault | Given by the owner, 31 December 2026. Not counted live yet |
| Bro Chat checks live prices, the news, posts on X and the Fear & Greed Index, and links the stories it used | The tools in `llm/knowledge_service.py` |
| Copy Trading: top traders or any Nado wallet, futures trades, within the size and leverage you set, 5 at once. The total limits the margin, not the loss | `trading/copy_service.py`, `screens/bots.py` |
| Text-to-Trade shows the price and the fee before the tap | `handlers/intent_parser.py`, `screens/trade.py` |
| Portfolio, orders, history. The red button stops bots and copies first, then closes every futures position | `screens/portfolio.py` (`x:pf:closeall`) |
| Alerts on a price, a funding rate or PnL, each sent once | `screens/alerts.py` |
| Use test money, and switch to real money later | `screens/start.py`, `screens/portfolio.py` |
| Six bots, one at a time | `strategy/strategy_registry.py`, `strategy/bot_runtime.py` |
| What each bot does | `engine/controllers/`, and in small in `src/sim.ts` |
| The PnL on a card is before fees, except for Delta Neutral | `portfolio/pnl_card_builder.py`, `handlers/pnl_cards.py` |
| Vault money is locked for 4 days; the bot can tell you when deposits open | `vault/nlp_vault_service.py`, `handlers/vault_handler.py` |
| The trading key can withdraw, but only to the owner's own wallet | <https://docs.nado.xyz/developer-resources/get-started/linked-signers.md> |
| The key is encrypted on our server. `/revoke` needs bots and copies stopped first, and ends the stop losses | `core/crypto.py`, `users/user_service.py`, `handlers/taps/account.py` |
| The stop on a trade you open yourself works only while our server is online. The take profit is an order on Nado | `trading/stop_loss_service.py`, `trading/trade_service.py` |
| A restart stops bots and pauses copying; positions stay open | `strategy/bot_runtime.py`, `trading/copy_service.py` |
| Settings, 1-Click Trading, Advanced. The bot never asks for a private key or recovery phrase | `screens/start.py` |
| Up to 50x on Bitcoin and Ethereum, less on every other market | `config.py`, and the margin weights in Nado's list: the next highest is Solana at 40x |
| More than $120 billion traded on Nado | $123B on <https://app.nado.xyz/markets>, 1 January 2027 |
| 0.01% when a trade opens and again when it closes, with Nado's fees and funding on top | `config.py` |
| Market and limit orders, take profit and stop loss | `screens/trade.py` |
| Six languages | `i18n.py` |
| Not available in the US, the UK, Canada, China, Singapore and other places | Terms of service, 3.2 |

### What the old site said that is not true, so it was changed or left out

- "It cannot deposit or withdraw assets": Nado lets this key withdraw to the owner's own wallet.
- "Earn maker rebates": Nado charges makers 0.01%.
- "Margin per trade: $5": copying needs at least $100.
- Points Tracker: removed from the bot.
- "Every order is now sent as a taker": the Volume Bot has more than one way to place its orders.
- "The signer is generated on your device": it is made on our server.
- "No browser": connecting needs one, to save the key on Nado.

## Never write

- "Cannot withdraw", "trade-only key", "non-custodial", "your keys never leave your device". They are not true for the key Nadobro uses.
- Bro Mode, or rewards for referrals. Neither is live.
- One leverage number for every market. Each market has its own cap.
- A made-up result or a made-up customer.

## Pictures and the film

- `public/media/bro-chat-720.mp4`, `bro-chat-1080.mp4`: the owner's Bro Chat launch film, unchanged, made smaller for the web. The page plays the small one; the sharp one is for a large screen with the sound on. `bro-chat.vtt` has its spoken lines. Read by text recognition once a second and looked through on 1 January 2027: no address, balance or contact, the bot's screens say Testnet, and the QR code opens `t.me/Nadbro_bot`.
- `src/assets/film.webp`: a still of the film.
- `src/assets/cards/`: made by the bot and supplied by the owner. Show them whole and unchanged. The mascot appears only on them.
- The three phones are not pictures. They are text in `index.html`, written by the bot's own screen functions at `c3db3de` with example figures, so every word and button is the bot's. When the bot changes them, run these again and change the page:
  - `bots.copy_setup(CopySetup(trader=…, total=500, per_trade=100, leverage=5, stop_loss=50, take_profit=100), network="testnet")`
  - `portfolio.portfolio(network="testnet", total=1046.20, free=612.40, positions=[BTC long +18.60, stop 47500; SOL short -4.15, stop 61], bots=[ETH Grid +3.42], closed_result=-2.31, closed_fees=0.84, closed_count=3)`
  - `alerts.alert_set` and `alerts.reached` for BTC above 50000, and `alerts.reached` for a BTC PnL above 50. The typed sentence is one that `notify/alert_text.py` understands.
  - The wallet address and the times are made up. The colours are close to Telegram's own, and follow the theme.
- `mark.webp`, `wordmark-dark.webp` (white, for the dark theme), `wordmark-light.webp` (navy, for the light theme): the real logo. Do not redraw or recolour it. The old site's white wordmark had a black box behind it; this one is see-through.
- `src/assets/markets/`: the logo of each market (owner, 1 January 2027). All are from Nado's own app, <https://app.nado.xyz/markets>, except `doge.png`, which the bot uses. They belong to their owners and only say which market is meant.
- `public/media/share-card.jpg`: what other apps show when the address is shared.
