# Timers

Quiet count-down timers for the browser: dark, offline, and installable on an Android phone.

**Use it:** https://www.drosidis.com/timers/ (work in progress: the timers themselves aren't built yet)

## Why this project exists

I wanted a timer app for myself, and a small, real project to learn from. You are welcome to use it too.

It is also an experiment: **how good is the code if Claude writes it and no human reviews it?** I deliberately skip code review here, which I wouldn't do on a production or team project. I want to see how fast this way of working is, and what quality comes out of it.

I am also using the project to:

- explore progressive web apps: offline use, and installing on a phone like a native app
- host a usable app on GitHub Pages, from the same repository as its source code
- try my [`flow` skills](https://github.com/drosidis/skills), a development process for Claude Code, outside the project they were made for

The reasoning behind the main technical choices is in [`docs/decisions/`](docs/decisions/), and the automated checks are in [`ci.yml`](.github/workflows/ci.yml).

## Develop

Needs Node 24.

```
npm install
npm run dev
```

Then open http://localhost:5173/timers/.

## Install on Android

Open https://www.drosidis.com/timers/ in Chrome, then choose "Install app" (or "Add to home screen") from the menu.
