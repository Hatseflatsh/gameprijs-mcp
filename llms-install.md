# Install Gameprijs.nl

Gameprijs.nl is a remote MCP server. There is nothing to download and no key or account to set up.

1. If your client supports remote servers (Streamable HTTP), add this address and choose no authentication:

   `https://gameprijs.nl/mcp`

2. If your client can only start a local program, add this to its MCP settings. It needs Node.js 18 or newer.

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

3. Check that it works: ask "Where is Elden Ring for PS5 cheapest in the Netherlands right now?". The client should call `get_game_prices`.
