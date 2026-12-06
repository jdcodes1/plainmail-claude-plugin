# Plainmail plugin

Email on your own domains, run from Claude. The plugin declares one remote MCP server, `plainmail`
(the Plainmail connector in the Claude directory), and one skill, `set-up-email`.

Sign in with OAuth when Claude asks (`/mcp` → plainmail). No API key.

## What the tools can do

Read only:
- `list_domains`, `list_mailboxes`: list your domains and mailboxes.
- `check_domain`: check a domain's mail DNS records with public DNS lookups.
- `list_messages`, `read_message`: list and read mail in your mailboxes.
- `get_attachment`: get a 10-minute download link for an attachment.
- `connect_dns_provider`: return a link where you connect your DNS provider yourself.

Change things:
- `add_domain`: add a domain to your account and **change its DNS records** at your DNS provider
  (when you have connected one), or list the records for you to add.
- `create_mailbox`: create a mailbox on a verified domain.
- `add_alias`, `set_sender_name`, `set_signature`: change a mailbox's aliases, From name and signature.
- `update_message`: mark mail read or unread, flag it, or move it (including to Trash).
- `send_message`: **send email** from your mailbox, including to people outside your account.

Delete or remove access:
- `delete_mailbox`: **delete** a mailbox and its mail.
- `delete_domain`: **delete** a domain and its mailboxes from your account.
- `remove_alias`: **delete** an alias.
- `reset_password`: **reset** a mailbox password; the old password stops working (changes access).

Every tool only acts on your own Plainmail account. Claude asks before sending or deleting.

- Privacy: https://plainmail.dev/privacy
- Terms: https://plainmail.dev/terms
- Support: https://plainmail.dev/contact
