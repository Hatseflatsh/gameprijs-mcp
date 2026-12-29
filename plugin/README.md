# Gameprijs.nl

Ask what a game, console or gift card costs in the Netherlands right now, with the fees of the checkout included.

This plugin connects Claude to the read-only server of [Gameprijs.nl](https://gameprijs.nl), a Dutch price comparison site, and adds one skill that explains how to read the prices. It needs no account and no key.

## What you can ask

- Where is Elden Ring for PS5 cheapest in the Netherlands right now?
- What does a PlayStation card of 50 euro cost today, with all fees?
- Which paid games can I claim for free today, and until when?
- Is a PS5 above or below the recommended price at the moment?

## Install in Claude Code

```
/plugin install gameprijs --marketplace Hatseflatsh/gameprijs-mcp
```

## What it contains

| Part | What it does |
| --- | --- |
| `gameprijs` server | Seven tools that only read: search, one game, consoles and accessories, gift cards, free games and the largest discounts |
| `gameprijs` skill | When to use the tools, how to use the open JSON data without them, and what to mention in an answer |

## What it sends

The tools send your search, such as the name of a game or the value of a card, to `https://gameprijs.nl/mcp`. If that server cannot be reached, the skill lets Claude read the same prices from the open JSON addresses under `https://gameprijs.nl/api/v1`, with only your search in the address. Nothing else is sent, searches are not stored, and nothing runs on your computer. The [privacy policy](https://gameprijs.nl/privacy-policy) says what the site itself keeps.

Prices are in euros and for buyers in the Netherlands. They come from official stores, Dutch web shops and key resellers, and every answer says which kind of shop it is. Gameprijs.nl sells nothing, shows no ads and earns nothing from links to shops.

## Help

The [documentation](https://gameprijs.nl/developers) describes every tool. Something wrong? Open an [issue](https://github.com/Hatseflatsh/gameprijs-mcp/issues).
