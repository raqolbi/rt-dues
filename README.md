# RT dues

An app that keeps the monthly dues of a neighbourhood: 40 houses, 50,000 rupiah a month, and a treasurer who used to write it all in an exercise book. The app and everything in it is in Indonesian. ([Bahasa Indonesia](README.id.md))

**The code was written by AI.** Claude wrote it, from requests by somebody who cannot program. This repository belongs to the series *Building an App with AI* on [raqolbi.my.id](https://raqolbi.my.id/notes/series/ai-app/), which shows the requests, the answers, and everything that was wrong the first time. The treasurer, the houses and the amounts are invented.

## What is in it

| | |
| --- | --- |
| `iuran-rt.html` | the app for one laptop. Double-click it. Nothing has to be installed |
| `aplikasi-online/` | the version for three people, with Firebase. Without a Firebase project it starts as a demonstration |
| `izin-penyimpanan.rules` | who may read and write what. This is the real guard |
| `CLAUDE.md` | the rules of the treasurer, which Claude Code reads at the start of every conversation |
| `LANGKAH-ONLINE.md` | putting it online, moving, and handing over to the next treasurer |
| `percakapan/` | the requests, word for word, and the answers, shortened |
| `tes/` | the tests |

Each part of the series that changed something has a tag, `part-03` to `part-19`.

## Tests

`npm install`, then `npm test`. You need Node.js 24.12 or newer and Java 21 or newer, because the permissions are tested with the official Firebase emulator. GitHub runs them at every push.

## Before you use it for real money

It has been tested with invented figures, in Chromium, and with the Firebase emulator. It has never been installed on a real Firebase project. Keep your exercise book next to it for the first months, and make backups.

## Licence

MIT
