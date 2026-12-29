---
name: gameprijs
description: Look up what a game, console or prepaid card costs in the Netherlands right now, checkout fees included, and which paid games are free to claim today. Use for questions about Dutch game prices, PS5, Xbox and Switch prices, gift cards such as PlayStation or Steam credit, and free games.
license: MIT
---

# Game prices in the Netherlands

[Gameprijs.nl](https://gameprijs.nl) compares Dutch web shops, official stores and key resellers and adds the fee a shop charges at the checkout.

## With the MCP server

If tools named `gameprijs` are connected, use those: `search`, `get_game_prices`, `get_gift_card_prices`, `get_console_prices`, `get_free_games`, `get_top_deals`. The address is `https://gameprijs.nl/mcp`, without a key.

## Without it

The same data is open as JSON, without a key, at most 60 requests a minute.

| Question | Address |
| --- | --- |
| Which page fits a name | `https://gameprijs.nl/api/v1/search.json?q=elden%20ring` |
| Prices of one game | `https://gameprijs.nl/api/v1/games/{slug}.json` or `https://gameprijs.nl/api/v1/games/steam-{appid}.json` |
| Consoles | `https://gameprijs.nl/api/v1/consoles/ps5.json` (also `xbox`, `switch-2`, `switch`) |
| Prepaid cards | `https://gameprijs.nl/api/v1/tegoed/{card}.json?value=20` |
| Free right now | `https://gameprijs.nl/api/v1/gratis-games.json` |
| Largest discounts | `https://gameprijs.nl/api/v1/deals.json` |

The full description is at `https://gameprijs.nl/openapi.json`.

## In the answer

- Give the total, not only the price on the shop's site, and say that the fees are included.
- Say what kind of shop it is. A key from a reseller is often cheaper but comes from a third party.
- Mention when the price was checked and link to the page on Gameprijs.nl.
