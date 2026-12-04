# Flare AI Skills

> Agent skills that give AI coding assistants like Cursor, Claude Code, Codex and other coding agents structured domain knowledge of Flare Network.

- URL: https://kristaps.me/projects/flare-ai-skills/
- Author: [Kristaps Grinbergs](https://kristaps.me/about/), Developer Relations Engineer Lead at Flare Network
- Link: https://dev.flare.network/network/guides/flare-ai-skills
- Tags: ai, agents, devrel

Flare AI Skills package Flare Network domain knowledge so coding agents stop guessing about FAssets, the Data Connector, Smart Accounts, Confidential Compute, and x402.

The files come from the developer hub: markdown skills, an MCP server, and llms.txt. You drop them into Cursor, Claude Code, Codex, or any agent that reads skill files.

## Stack

- Markdown skills
- MCP
- llms.txt
- Cursor / Claude Code / Codex

## Architecture

### What the agent gets

Structured docs instead of a scraped homepage. Skills describe flows, contract addresses, and gotchas so the model can write against Flare APIs without mixing up Coston and Coston2.

### How it is served

Markdown on the Developer Hub, plus MCP and llms.txt so agents can pull context without a browser. Same source as the human docs.

## Links

- [Developer Hub guide](https://dev.flare.network/network/guides/flare-ai-skills)
- [Flare MCP server](https://kristaps.me/projects/flare-mcp/)
- [x402 weather agent](https://kristaps.me/projects/x402-agent/)
- [Write-up: x402 + AI agents](https://kristaps.me/blog/x402-ai-agent-stablecoin-payments/)
