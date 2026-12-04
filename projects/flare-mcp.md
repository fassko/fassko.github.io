# Flare MCP Server

> A hosted MCP server at mcp.flare.network that gives coding agents live Flare Network data: Developer Hub search, chain state, and unsigned transactions for FTSO, FDC, FAssets, Smart Accounts, and Confidential Compute.

- URL: https://kristaps.me/projects/flare-mcp/
- Author: [Kristaps Grinbergs](https://kristaps.me/about/), Developer Relations Engineer Lead at Flare Network
- Link: https://mcp.flare.network/
- Tags: mcp, ai, agents

The Flare MCP server connects Cursor, Claude Code, Claude Desktop, and other MCP clients to live Flare Network data. No API key. Responses are JSON over streamable HTTP at [mcp.flare.network](https://mcp.flare.network/).

It searches the Developer Hub, reads chain and protocol state, and builds unsigned transactions for FTSO, FDC, FAssets, Smart Accounts, and Confidential Compute. The client signs and sends those transactions. The server does not.

## Stack

- MCP
- Streamable HTTP
- Flare RPC
- Developer Hub

## Architecture

### What the agent can do

Ask in plain language. flare is Flare Mainnet and coston2 is the testnet. Typical asks: the current FLR/USD price, FXRP agents with free collateral, what an XRPPayment attestation proves, or whether mainnet is synced and which FSP voting round is open.

### Reads and unsigned transactions

Tools that read state return chain and protocol data. Tools named *_build_* return an unsigned transaction and a simulation. Sign and send that transaction in your own wallet.

### How clients connect

Claude Code adds it with claude mcp add --transport http. Cursor points ~/.cursor/mcp.json at the same URL. Claude Desktop connects through mcp-remote because it starts a local command.

## Links

- [mcp.flare.network](https://mcp.flare.network/)
- [Developer Hub guide](https://dev.flare.network/network/guides/flare-mcp-server)
- [Flare AI Skills](https://kristaps.me/projects/flare-ai-skills/)
