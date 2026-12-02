# Plainmail for Claude

[![jdcodes1/plainmail-claude-plugin MCP server](https://glama.ai/mcp/servers/jdcodes1/plainmail-claude-plugin/badges/score.svg)](https://glama.ai/mcp/servers/jdcodes1/plainmail-claude-plugin)

Real mailboxes on your own domains, set up and handled from Claude. Ask "set up hello@mynewapp.com" and Claude adds the domain to Plainmail, writes the MX, SPF, DKIM and DMARC records at your DNS host (Cloudflare, Vercel or Porkbun, or gives you the records to copy anywhere else), waits until they're live and creates the mailbox. After that it can read, send and reply to mail on that address. The mailbox is a normal IMAP account, so it also works in Apple Mail, the Gmail app, Outlook or Thunderbird.

## What's inside

- The Plainmail remote MCP server (`https://app.plainmail.dev/api/mcp/mcp`), signed in with OAuth. No API key to copy.
- A `set-up-email` skill with the setup steps.
- `server/`: a stdio MCP server you run yourself, for clients that can't use remote servers.
- A `plainmail-cli` skill for local agents (Claude Code, OpenClaw, Codex) that drives the [`plainmail` npm CLI](https://www.npmjs.com/package/plainmail): short commands, fewer tokens than MCP calls.

## Install

```
/plugin marketplace add jdcodes1/plainmail-claude-plugin
/plugin install plainmail@plainmail
```

Then run `/mcp`, pick plainmail and sign in. You choose which permissions to allow: read mail, send and organize mail, and manage domains and mailboxes.

You need a [Plainmail account](https://app.plainmail.dev/signup) ($5 a month for up to 50 domains).

## Run the stdio server

Needs Node 20+ and a Plainmail API key (create one in [Settings](https://app.plainmail.dev/settings)). It has no dependencies; it relays to the hosted Plainmail API.

```json
{
  "mcpServers": {
    "plainmail": {
      "command": "node",
      "args": ["/path/to/plainmail-claude-plugin/server/index.mjs"],
      "env": { "PLAINMAIL_API_KEY": "your key" }
    }
  }
}
```

Without a key it starts and lists its tools, but calls return an error.

## Links

- Docs: https://plainmail.dev/docs
- Privacy: https://plainmail.dev/privacy
- Support: support@plainmail.dev
