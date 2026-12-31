# Shunt for agents

A plugin that lets coding agents read and append to the Shunt clipboard history through the `shunt` command. It holds one skill and two hooks. There is no MCP server.

The hooks run `shunt hint start` and `shunt hint prompt`. They never block, have a 2 second limit, and print nothing when `shunt` is not installed or not running. They print no content, title, link, file name, or search text.

## Install

For Claude Code, run this in the folder of the Shunt repository:

```sh
claude plugin marketplace add ./plugin/shunt
claude plugin install shunt@shunt
```

For another agent, copy the folder `skills/shunt` into its skills folder. That gives it the skill without the hints.

## What each harness cannot do

| Harness | Works | Cannot |
|---|---|---|
| Claude Code | skill, session hint, prompt hint | Nothing known to be missing |
| Codex | skill, session hint, prompt hint | Hooks run only after you review and trust them in Codex |
| Hermes, and rLLM agents on it | skill, prompt hint | Hermes drops what a session start hook prints, so there is no session hint. Hooks run only after `--accept-hooks` or one approval. A prompt hint is lost when the hook input, which carries the whole conversation, is larger than 1 MiB |

In every harness a hint only helps the agent. It does not stop anything.

## Limits

A program that runs as you can still ask the system for the current clipboard. The command and the encryption close the ordinary ways. They are not a wall between two programs of one user.
