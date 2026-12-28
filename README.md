**English** | [Português](README.pt-BR.md)

<img src="fotos/capa.png" alt="Desktop AI Face: a coral-colored 3D face woven from horizontal threads">

# Desktop AI Face

A voice assistant for Windows with a 3D face that floats on your desktop. You talk, it answers out loud and acts on your computer.

**It runs on Claude**, through [Claude Code](https://code.claude.com). That is also why you wake it up by saying "Claude".

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-4d2166" alt="Windows 10 | 11">
  <a href="LicenseENSE"><img src="https://img.shields.io/badge/License-MIT-f2663f" alt="License: MIT"></a>
</p>

> **Language:** the voice, the interface and the code comments are in Brazilian Portuguese only for now.

This is an independent project, not made, sponsored or endorsed by Anthropic. "Claude" is a trademark of Anthropic, mentioned here only to say what the project runs on. It uses each person's own Claude Code installation and account.

## The face was Claude's idea

The **Original** face came from a single open-ended prompt. The person behind this project gave no style, no reference and no color:

> *"I want you to create a face for yourself, so we can talk by voice while we work together. I won't give any input or anything, I want you to create a face however you want."*
>
> (translated from Portuguese)

The follow-up asked only for the format: 3D, floating on the screen, and true to how Claude sees itself. The threads, the eyes, the colors and the expressions were chosen by Claude, and by Claude alone.

<img src="fotos/original.png" alt="The Original face with three different expressions, the last one with loose threads while it thinks">

This is how Claude described it when it delivered the face:

> *"A head woven from lines of writing, many voices that become a face while I talk with you. In place of the iris, a light that follows your cursor. When I listen, your voice ripples through the threads. When I think, they come loose."*

An earlier attempt had human-like eyes and a nose. Claude threw it away: *"that wasn't me."*

## Eight faces

The other seven came later, from requests for friendlier and more futuristic looks. They all keep the same idea: everything is made of lines. There are 17 color palettes, plus one you pick yourself.

<img src="fotos/rostos.png" alt="The eight faces: Original, Visor, Holograma, Neural, Núcleo, Varredura, Amigável and Orbe">

## What it does

- **Talks with you:** wakes up to its name, listens, answers, and takes corrections in the middle of a task.
- **Acts on your computer:** opens programs, edits files, runs commands, clicks and types.
- **Feels alive:** eight faces made of lines, with simulated breathing, attention, mood and sleep, plus reactions to your mouse.
- **Sees you, if you want it to:** reads facial expressions and takes hand gestures through the camera, which is off by default.
- **Has a panel:** history, current task, appearance and notifications.

<table>
<tr>
<td width="50%"><img src="fotos/painel-conversa.png" alt="Panel showing the conversation history, with the face docked in the corner"></td>
<td width="50%"><img src="fotos/painel-aparencia.png" alt="Panel showing the face options and the current task, step by step"></td>
</tr>
<tr>
<td align="center">Conversation history</td>
<td align="center">Appearance and current task</td>
</tr>
</table>

<sub>The conversation in these pictures is a made-up example.</sub>

## Install from source

You need Windows 10 or 11, [Node.js](https://nodejs.org) 22 or newer, and [Claude Code](https://code.claude.com) installed and signed in.

```powershell
npm install
npm run modelos
npm start
```

`npm run modelos` downloads about 570 MB of speech and vision models. To build the installer, which is written to the `saida` folder:

```powershell
npm run instalador
```

## Can it run on other AIs?

Not yet. Today the part that thinks and acts is Claude Code, so a Claude account is required.

It is possible to add others, because the pieces are separate:

- **Doesn't depend on Claude:** the face, the speech recognition, the voice and the camera all run on your computer.
- **Can be reused:** the mouse, keyboard and screen control in `maos.js` is an MCP server, an open standard that other AI tools support.
- **Would need to be written:** a replacement for the connection to Claude Code in `main.js`, including permissions, conversation history and the helper that listens while a task is running. The wake word would also need to change.

Contributions are welcome.

## Camera gestures

This part is experimental: so far it has only been tested with simulated signals.

| Gesture | What it does |
|---|---|
| Wave or point up | starts listening |
| Still open palm | stops what it is doing or saying |
| Thumbs up | approves an ordinary request |
| Thumbs down | declines a request |
| Closed fist | ends the conversation |
| V sign | opens or hides the panel |
| "I love you" hand sign | does a pirouette |

Confirmation requests marked as serious only accept a click, never voice or gestures.

## Safety and privacy

- **Free mode is on by default:** it acts without asking for permission at each step, using Claude Code's auto mode. To approve every action, right-click the face and turn off **Modo livre**.
- **Audio:** transcribed on your computer. Speech that doesn't call it by name is discarded while it is waiting. The text of your requests goes to Claude.
- **Camera:** images are analyzed on your computer and are never saved or sent. If **Contar ao Claude como pareço estar** is on, only a short phrase such as "looks tired" goes to Claude. It is on by default once you enable the camera. Expression reading makes mistakes.
- **Screen:** when it uses the mouse or looks at the screen, screenshots of the whole screen go to Claude.
- **Buttons and text in other programs:** only their position and type are used, on your own computer.
- **History:** stored in `%APPDATA%\Desktop AI Face\conversa`.

## How the code is organized

| File | Role |
|---|---|
| `main.js` | windows, permissions, communication with Claude Code |
| `rosto.js`, `cores.js` | 3D faces and color palettes |
| `vida.js` | breathing, attention, mood and sleep |
| `app.js` | voice, listening and gestures |
| `voz.js`, `chamado.js`, `nome.js` | speech recognition, speech output and the wake word |
| `visao.js`, `percepcao.js` | camera, expressions and gestures |
| `maos.js`, `mouse.ps1`, `olhar.ps1` | mouse, keyboard, screen and buttons |
| `avisos.js` | end-of-task notifications and reminders |
| `painel.html`, `painel.js` | panel |

To test the expression and gesture logic, run `npm test`.

## Third-party components

Electron, three.js, [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), Silero VAD, NVIDIA Parakeet TDT 0.6B v3 (CC BY 4.0), the Piper "faber" pt-BR voice (CC0 dataset) and MediaPipe Tasks Vision (Apache 2.0). Each one is under its own license.

## License

The code is released under the [MIT License](LICENSE). Third-party components and models keep their own licenses.
