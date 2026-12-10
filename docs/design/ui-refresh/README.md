# UI refresh: design record

This folder keeps what the UI refresh produced besides the code: the design canvas that shows the new interface, and the delivery record of the work.

| File | What it is |
| --- | --- |
| [`artifact/`](artifact/) | The files of the Claude design canvas "Motion Manga Lab UI refresh", exactly as published (version `1796943625-00c0`). |
| [`feature-document.md`](feature-document.md) | The feature document: requirements quoted from the owner, tasks, and the log of decisions, measurements and verification. |

## The design canvas

The canvas lives at <https://claude.ai/artifact/GwTjvwp4yryonriM1NeRCr> and is private to its owner. It holds 21 artboards:

- **New interface, desktop:** sign in, page library, page editor (entry artboard `Main.dc.html`), editor preview, chapters and private reading, reviewed snapshot and guest link, guest reading.
- **New interface, phone:** the same screens at 390 px, without the share panel.
- **Design language:** `Foundations.dc.html`, the colour, type and spacing tokens and the shared controls.
- **Before, version 0.1.0:** seven desktop screens of the previous interface, for comparison.

Every artboard is a DOM snapshot of the real application, captured in headless Chrome against an isolated server with synthetic pages, then rendered with the application's own compiled stylesheet:

- `app.css`: the new stylesheet at page width.
- `app-phone.css`: the same stylesheet with width media queries resolved at 390 px.
- `before.css`: the stylesheet of version 0.1.0.

`canvas.json` places the artboards on the canvas.

### What is not in this folder

- **The page pictures.** The three synthetic page pictures the artboards show are uploads of the canvas and are referenced as `/_blob/…` URLs, so outside the canvas the artboards show empty frames where the pictures go. They are not kept here because the local delivery bundle accepts only text source files under `docs/`.
- **The canvas runtime.** `support.js`, which each artboard links, belongs to the canvas type and is served by the canvas.

## The feature document

`feature-document.md` is a copy of the working document `odd/tasks/ui-refresh.md`, which stays outside version control. Local paths are replaced by placeholders such as `<repository>` and `<scratchpad>`. Its log refers to scratch commits in private copies; the commits that landed are the ones on `main`.
