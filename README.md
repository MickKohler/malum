<div align="center">

# malum

**A Windows overlay that explains your exercise sheets.**

Hold a shortcut, ask "Explain exercise 1b" or "Plot the function in 2a", let go.<br>
malum looks at the window you have open, explains it out loud, shows the key formulas and plots functions.

[![CI](https://github.com/MickKohler/malum/actions/workflows/ci.yml/badge.svg)](https://github.com/MickKohler/malum/actions/workflows/ci.yml)
[![Platform: Windows](https://img.shields.io/badge/platform-Windows-0078D4?logo=windows&logoColor=white)](#development)
[![Built with Tauri 2](https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white)](https://tauri.app)
[![Rust](https://img.shields.io/badge/Rust-backend-DEA584?logo=rust&logoColor=white)](src-tauri/src)
[![React + TypeScript](https://img.shields.io/badge/React-TypeScript-3178C6?logo=typescript&logoColor=white)](src)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/MickKohler/malum?label=release)](https://github.com/MickKohler/malum/releases/latest)

**[Download for Windows](https://github.com/MickKohler/malum/releases/latest)**

</div>

> [!NOTE]
> malum is a personal portfolio project and still a work in progress, not a commercial product.
> It runs on the **free tier** of Google's Gemini API, so an answer usually takes 10 to 20 seconds,
> and requests sometimes fail when Google's servers are busy or the free quota is used up.
> That is expected, not a bug: see [Troubleshooting](#troubleshooting).

<div align="center">

<img src="docs/media/plot.png" alt="malum next to an exercise sheet, showing the solution steps, key formulas and a plot of the function" width="820">

</div>

## Features

- **Push-to-talk or type.** Tap <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Space</kbd> (by default) to type, hold it to ask by voice.
- **Sees what you see.** The window in front is captured on key press, with a preview you can remove before sending.
- **Explains out loud.** A spoken explanation plus short steps, read aloud with natural text-to-speech.
- **Real math.** Formulas are typeset with KaTeX, functions are plotted right in the answer.
- **Follow-up questions.** Ask "why?" and malum keeps the context of the conversation.
- **English or German.** It answers in the language you ask in.
- **Private by design.** Nothing is written to disk, and the API key stays in the Windows Credential Manager.
- **Settings.** Change the shortcut, pick one of 30 voices, turn off read-aloud or window sharing.

| Before asking: the window that will be shared | The spoken explanation, with steps below |
|:---:|:---:|
| <img src="docs/media/preview.png" alt="The overlay with a preview of the captured window and a button to remove it" width="400"> | <img src="docs/media/explain.png" alt="The overlay explaining how to find the coefficients of the polynomial" width="400"> |

<sub>Exercise in the screenshots: "Graph Features" from
[MIT OpenCourseWare 18.01SC Single Variable Calculus](https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/),
Fall 2010, licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).</sub>

<p align="center">
  <img src="docs/media/settings.png" alt="The settings window: API key, shortcut, voice, read-aloud, window sharing and start with Windows" width="380"><br>
  <sub>Settings, opened from the tray icon. Changes apply right away.</sub>
</p>

## How it works

```mermaid
sequenceDiagram
    actor You
    participant UI as Overlay UI<br/>(React + TypeScript)
    participant Rust as Tauri backend<br/>(Rust)
    participant Win as Windows
    participant Gemini as Gemini API

    You->>Rust: hold Ctrl+Shift+Space
    Rust->>Win: capture window in front (PrintWindow)
    Rust->>UI: show overlay, start recording
    UI->>UI: record voice (MediaRecorder, WebM/Opus)
    You->>Rust: release shortcut
    UI->>Rust: ask(question or audio)
    Rust->>Win: read API key (Credential Manager)
    Rust->>Gemini: question + screenshot + conversation so far
    Gemini-->>Rust: JSON answer (spoken text, steps, LaTeX, plot)
    Rust-->>UI: answer
    UI->>UI: render KaTeX, sample with mathjs, draw SVG plot
    UI->>Rust: speak(text)
    Rust->>Gemini: text-to-speech
    Gemini-->>UI: WAV audio, played back
```

A few details worth knowing:

- **The API key never reaches the UI.** All requests run on the Rust side.
- **Stateless conversations.** The full history is sent with each question and Google stores
  nothing (`store: false`); the screenshot goes with the first question only.
- **Robust against overload.** When a model is busy (HTTP 503), malum falls back to the next one.
- **Every step can be interrupted.** <kbd>Esc</kbd> cancels recording, the request and playback.

Design decisions and their reasons are logged in [docs/DESIGN.md](docs/DESIGN.md).

## Getting started

1. Download `malum_<version>_x64-setup.exe` from the
   [latest release](https://github.com/MickKohler/malum/releases/latest) and run it.
2. The installer is not code-signed, so Windows SmartScreen may warn you. Click
   **More info**, then **Run anyway**.
3. Start malum from the Start menu; it runs in the system tray. Open any window, press
   <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Space</kbd> and ask.

On first use, malum asks for a free [Gemini API key](https://aistudio.google.com) and stores it in
the Windows Credential Manager.

**Privacy note:** only the window in front is captured, never the whole screen. On Gemini's free
tier, Google may use inputs to improve its products, so only use malum with exercise material.

### Why Gemini?

malum currently works with Google's Gemini API only. It was chosen because its free tier
covers everything malum needs in one place: a screenshot and a voice recording as input,
structured JSON answers, and natural text-to-speech for reading the answer aloud.

Each user brings their own key; none is included in this repository. Other providers
(OpenAI, Anthropic, …) won't work by just pasting their key, but all API code lives in one
module, [`src-tauri/src/gemini.rs`](src-tauri/src/gemini.rs), so swapping the provider
means rewriting that file, not the app.

## Troubleshooting

**Answers take 10 to 20 seconds.** Gemini works through the exercise step by step before it
answers, and the spoken version is generated separately afterwards. On the free tier this
takes a moment, especially for longer exercises.

**"Gemini is overloaded right now."** Google's free models are sometimes busy. malum then
tries a second model automatically; if that one is busy too, wait a moment and ask again.

**"Free quota reached."** The free tier allows a limited number of requests per minute and
per day ([rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)). Wait a minute,
or until the next day if you asked a lot.

**"Can't reach Gemini."** malum couldn't connect within 60 seconds. Check your internet
connection, VPN or firewall.

**The answer isn't read aloud.** Read-aloud may be turned off in the settings, or the voice
request failed. Click the speaker button next to the answer to try again.

**The shortcut does nothing.** Another app may use the same combination. Choose a different
one in the settings (right-click the tray icon, then **Settings…**).

## Development

Requires Node.js, Rust and the [Tauri prerequisites](https://tauri.app/start/prerequisites/).

```powershell
npm install
npm run tauri dev     # run
npm run tauri build   # build the installer
```

Every push runs the checks in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) on a Windows
machine: the frontend tests (Vitest), the TypeScript check and build, `cargo fmt`, `clippy` and the
Rust tests. To run them locally:

```powershell
npm test
cd src-tauri
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

To try it without your own material, open [`docs/demo/sheet.html`](docs/demo/sheet.html) in a
browser and ask about it.

```
src/              overlay UI (React): answer view, KaTeX, plots, voice recording
src-tauri/src/    backend (Rust): shortcut, tray, window capture, key storage, Gemini client
spikes/api/       standalone script used to validate the Gemini API before building the app
docs/             design notes, screenshots and the demo exercise sheet
```

Built with the help of [Claude Code](https://claude.com/claude-code).

## License

[MIT](LICENSE)
