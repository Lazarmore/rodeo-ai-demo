# Ask Rodeo

A demo assistant for [Rodeo Club](https://www.rodeoclub.eu), a sports community in Košice, Slovakia, built with [AI Connect](https://github.com/tensorpass/aiconnect). Visitors ask about the runs, padel, recovery and memberships, and the answer runs on their own AI account or on TensorPass's free answers.

It is separate from the live Rodeo Club app. It uses public information only and has no access to member data.

## Why this product

Someone who has never been to Rodeo has small questions that decide whether they come: do I need to be fit, can I come alone, which court do I pick. A small club cannot pay for every AI answer, so an assistant that costs the club nothing per answer fits well.

## Decisions

- **Four narrow tools, all read only.** The assistant looks facts up and is told not to answer club questions from memory.
- **An honest calculator.** `check_plus_value` works out whether the paid RODEO+ membership pays off from the visitor's own numbers. If it does not, the assistant should recommend the free RODEO ID.
- **No guessed prices.** Event prices are not published, so the tool requires them from the visitor.
- **Useful when the AI is not.** The first Saturday, the court picker and the RODEO+ calculator work on the page without any AI, so a visitor gets something even if no answer comes back.
- **One calculation.** The page's calculator and the `check_plus_value` tool run the same file, so they cannot disagree.
- **Checkable without AI.** The last section of the page calls the MCP server directly and shows what each tool returns.
- **No invented dates.** The demo is not connected to the live programme, says so, and links to it.

## Run it

```bash
npm install
npm start
```

The page is at http://localhost:7117. `npm test` runs the tests.

| File | What it does |
|---|---|
| `public/index.html`, `style.css`, `page.mjs` | The page, the chat element and the interactive parts |
| `public/plus.mjs` | The RODEO+ calculation, shared by the page and the tool |
| `lib/club.mjs` | Public facts about the club |
| `lib/mcp.mjs` | The MCP server and its four tools |
| `api/mcp.mjs`, `server.mjs` | The same MCP server on Vercel and locally |

Built by Filip Lazar with Claude Code. The Rodeo Club name, logo and photos belong to the club and are not licensed for reuse.
