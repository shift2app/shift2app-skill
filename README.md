# Shift2App skill for AI assistants

[Shift2App](https://shift2app.com) turns a website, or a ZIP of HTML, CSS and JavaScript files, into a native Android app. This skill teaches an AI assistant to write website code that uses the phone functions of such an app and still works in a normal browser.

With it, you can ask for things like:

- "Add a share button to every product page."
- "Add a QR code scanner to the check-in page, with a text field for normal browsers."
- "Send a push notification to the customer when an order is shipped."

## Install

It follows the open [Agent Skills](https://agentskills.io) format, so one skill works in all assistants that read it.

### Coding assistants: one command for all

Run this in the folder of your project (it needs Node.js):

```
npx skills add shift2app/shift2app-skill
```

It asks which assistants you use and puts the skill in the right place: Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, Antigravity, Windsurf, Cline, OpenCode, Roo Code and many more.

### Chat apps: ChatGPT, Claude, Gemini and others

- **Claude app:** download [`shift2app-skill.zip`](shift2app-skill.zip) and add it at [claude.ai/plugins](https://claude.ai/plugins).
- **ChatGPT, Gemini and any other chat:** download [`shift2app-skill.txt`](shift2app-skill.txt), attach it to your message and write "Follow this guide".

The steps for each app, in twelve languages: [shift2app.com/docs/build-with-ai](https://shift2app.com/docs/build-with-ai).

### By hand

Copy the folder `skills/shift2app` into your project:

| Assistant | Folder |
|---|---|
| Codex, Cursor, GitHub Copilot, Gemini CLI, Antigravity | `.agents/skills` |
| Claude Code, GitHub Copilot | `.claude/skills` |

### With the assistant's own command

```
# Claude Code
claude plugin marketplace add shift2app/shift2app-skill
claude plugin install shift2app@shift2app

# GitHub CLI
gh skill install shift2app/shift2app-skill shift2app

# Gemini CLI
gemini skills install https://github.com/shift2app/shift2app-skill.git --path skills/shift2app
```

## What is inside

| File | What it holds |
|---|---|
| `skills/shift2app/SKILL.md` | Rules, which function fits which wish, and which switch it needs in the dashboard |
| `references/functions.md` | The phone functions with their values |
| `references/features.md` | Examples for each feature |
| `references/push-and-user-ids.md` | Push notifications from your server, and user IDs |
| `references/shift2app.d.ts` | TypeScript definitions |
| `assets/shift2app-helper.js` | A small helper that works in the app and in every browser |
| `shift2app-skill.zip`, `shift2app-skill.txt` | The same skill for chat apps |

## Good to know

- The skill has no login and no key, and it sends nothing to Shift2App. Keep your API key on your server and out of chats.
- AI assistants make mistakes. Try the page in a normal browser and in your app before your customers use it.
- These files are made from the source of the app builder, so please do not send pull requests for them. Tell us about mistakes at [shift2app.com/support](https://shift2app.com/support) or in the [community](https://shift2app.com/community/).
- This repository holds the skill only. Shift2App itself is a service of Whizzybase Technologies and is not open source.

## License

[Apache 2.0](LICENSE), for the files in this repository. You may use the code in your own websites, also paid ones. The license does not cover the name and logo of Shift2App.

[Documentation](https://shift2app.com/docs/) | [Video tutorials](https://shift2app.com/docs/video-tutorials) | [YouTube](https://www.youtube.com/@Shift2App)
