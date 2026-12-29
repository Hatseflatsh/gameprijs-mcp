# Gameprijs.nl MCP server

Ask your AI assistant what a game, console or gift card costs in the Netherlands right now, with the checkout fees included.

[![Gameprijs.nl MCP server](https://glama.ai/mcp/servers/Hatseflatsh/gameprijs-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Hatseflatsh/gameprijs-mcp)

This is the MCP server of [Gameprijs.nl](https://gameprijs.nl), a Dutch price comparison site. It is remote, read-only and free, and it needs no key or account.

```
https://gameprijs.nl/mcp
```

Key resellers often show a low price and add a fee at the till. Gameprijs.nl measures those fees and compares what you really pay, next to official stores and Dutch web shops. It sells nothing, shows no ads and earns nothing from links to shops.

## Connect

**Claude** (web, desktop, mobile): open [Connectors](https://claude.ai/customize/connectors), choose *Add custom connector* and paste the address.

**Claude Code**

```bash
claude mcp add --transport http gameprijs https://gameprijs.nl/mcp
```

**ChatGPT**: open [Plugins](https://chatgpt.com/plugins), press the plus button, choose *Add custom MCP server*, paste the address and choose *No authentication*. Whether you can add one depends on your plan.

**Gemini CLI**

```bash
gemini extensions install https://github.com/Hatseflatsh/gameprijs-mcp
```

**Claude Code, as a plugin** (the server plus a skill that knows how to read the prices)

```
/plugin install gameprijs --marketplace Hatseflatsh/gameprijs-mcp
```

**Cursor** (`.cursor/mcp.json`) and other clients with an `mcpServers` block

```json
{
  "mcpServers": {
    "gameprijs": { "url": "https://gameprijs.nl/mcp" }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "gameprijs": { "type": "http", "url": "https://gameprijs.nl/mcp" }
  }
}
```

**A client that can only start a local program**: this repository holds a small bridge without dependencies. It needs Node.js 18 or newer and passes every message on to the address above.

```json
{
  "mcpServers": {
    "gameprijs": {
      "command": "npx",
      "args": ["-y", "github:Hatseflatsh/gameprijs-mcp"]
    }
  }
}
```

## Tools

| Tool | Answers |
| --- | --- |
| `search` | Which game, console, gift card or discount code page fits a search such as "gta 6", "bo7 ps5" or "psn 50 euro", with the lowest total of this moment |
| `fetch` | Everything about one search result as text: every shop, price, total, region and time of the last check |
| `get_game_prices` | Where one game is cheapest on PC, PS5, PS4, Xbox, Switch or Switch 2. Takes a name, a Steam app id or a slug |
| `get_gift_card_prices` | Where PlayStation, Xbox, Steam and Nintendo credit, Robux, V-Bucks, Game Pass and 29 other cards and subscriptions are cheapest, and when smaller cards together cost less |
| `get_console_prices` | The cheapest PS5, Xbox Series, Switch 2 or Switch at Dutch shops, compared with the recommended price, and controllers, headsets and chargers |
| `get_free_games` | Paid games a shop gives away right now, with the end time, and games that are always free |
| `get_top_deals` | The largest discounts at official stores, checked in the past 24 hours |

All tools only read. Results carry structured data and the same data as text.

### Questions to try

- Where is Elden Ring for PS5 cheapest in the Netherlands right now?
- What does a PlayStation card of 50 euro cost today, with all fees?
- Which paid games can I claim for free, and until when?
- Is a PS5 above or below the recommended price at the moment?
- Is there a discount code that works at Kinguin?

### What a price looks like

`get_game_prices` with `{ "game": "elden ring", "platform": "ps5", "limit": 1 }` on 29 December 2026:

```json
{
  "title": "Elden Ring",
  "platform": "PS5",
  "url": "https://gameprijs.nl/game/elden-ring-ps5",
  "offers": [
    {
      "store": "Galaxus.nl",
      "store_type": "web shop",
      "price_eur": 29.99,
      "total_eur": 32.98,
      "estimated": false,
      "stock_confirmed": true,
      "checked_at": "2026-12-29T01:30:10.658+00:00"
    }
  ]
}
```

- `total_eur` is what you pay in the Netherlands: with fees, delivery and a tested discount code where there is one.
- `estimated: true` means the fees were worked out from our own measurements at that shop.
- `store_type` is `official`, `web shop` or `keyshop` (a reseller of activation codes). Check the region before you buy a code.
- Prices change during the day. Name the time in `checked_at` and link to `url`.

## Without MCP

The same data is open as a plain API without a key: [documentation](https://gameprijs.nl/developers), [OpenAPI description](https://gameprijs.nl/openapi.json). At most 60 requests a minute per address. You may use the data when you name Gameprijs.nl and link to the page of the game.

## In het Nederlands

Met deze koppeling leest ChatGPT, Claude of een andere AI-assistent de prijzen van [Gameprijs.nl](https://gameprijs.nl): games, consoles, accessoires en tegoedkaarten, met de kosten aan de kassa erbij. Het is gratis, je hebt geen account of sleutel nodig en de koppeling kan alleen lezen. De uitleg stap voor stap staat op [gameprijs.nl/data](https://gameprijs.nl/data#ai-assistent).

## Privacy

The server receives the question your assistant sends, such as the name of a game. Gameprijs.nl does not store these questions. See the [privacy statement](https://gameprijs.nl/privacy-policy).

## Development

`npm test` runs the tests of the bridge. The server itself is part of Gameprijs.nl. It speaks protocol version 2026-07-28 and, for older clients, 2025-11-25, 2025-06-18 and 2025-03-26.

Found a wrong price or a tool that does not work? [Open an issue](https://github.com/Hatseflatsh/gameprijs-mcp/issues).

## License

The code in this repository is available under the [MIT License](LICENSE). Gameprijs.nl is a site of Linktool B.V. in the Netherlands (KVK 95165703).

## Desktop bundle and npm release

The unsigned Claude Desktop bundle uses the same Node bridge as npm. Open the reviewed `.mcpb` in Claude Desktop and check its publisher and permissions. Every MCP request, including the query and client metadata, goes to [Gameprijs.nl](https://gameprijs.nl/privacy-policy). The bridge stores no credentials and needs no API key. Keep personal information out of queries.

Run `npm test` and `npm pack --dry-run` before release. Generate a bundle from only the runtime files with the [MCPB CLI](https://github.com/modelcontextprotocol/mcpb).

```sh
staging=$(mktemp -d)
cp manifest.json logo.png server.mjs LICENSE "$staging/"
npx --yes @anthropic-ai/mcpb@2.1.2 validate manifest.json
npx --yes @anthropic-ai/mcpb@2.1.2 pack "$staging" gameprijs-2.0.0.mcpb
```

Check the production endpoint's `tools/list`, `resources/list` and `prompts/list` before publishing. The remote service controls availability. With approval, sign in as an authorized maintainer of the gameprijs scope and run `npm publish --access public`. After publication, the stdio command is `npx -y @gameprijs/mcp@2.0.0`.
