<p align="center">
  <img src="docs/icon.png" width="160" alt="CraftDora app icon – a pixel-art pink tulip">
</p>

<h1 align="center">CraftDora</h1>

<p align="center">
  <b>Turn your photos into cross-stitch patterns and paint-by-numbers sheets – free and offline, in any browser or as an app for Mac and Windows.</b><br>
  Created by <a href="https://zsolthoffmann.com">Zsolt Hoffmann</a> · <a href="https://www.instagram.com/zsolthoffmanncom">Instagram</a>
</p>

<p align="center">
  <img alt="macOS 12+" src="https://img.shields.io/badge/macOS-12%2B-lightgrey">
  <img alt="Windows 10/11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-lightgrey">
  <img alt="License: GPL-3.0" src="https://img.shields.io/badge/license-GPL--3.0-c2185b">
  <img alt="Languages: English, Hungarian" src="https://img.shields.io/badge/languages-English%20%7C%20Magyar-c2185b">
</p>

<p align="center">
  <a href="https://zsohoffmann.github.io/CraftDora/"><b>▶ Try CraftDora in your browser</b></a> – works on Windows, Mac, Linux and iPad, nothing to install
  &nbsp;·&nbsp; <a href="../../releases"><b>Download for Mac or Windows</b></a>
</p>

---

## Why CraftDora?

I'm a photographer. I spend my days thinking about light, colour and the moments worth keeping – and I've always admired how cross-stitchers turn those same moments into something you can hold, one tiny X at a time.

Most pattern makers are online services, subscriptions or apps that want an account and an internet connection. I wanted the cross-stitch community to have an option that is **completely free, works offline and keeps your photos on your own computer**.

We live in the age of AI, where images can be generated in seconds. CraftDora goes the other way: it uses the computer only to prepare the chart, so that **people can create something slow, personal and handmade**. If it helps even one new piece of embroidery come into the world, it has done its job.

## Two crafts in one studio

The web version is a small craft studio. The start screen offers two crafts and your recent projects:

- **Cross-stitch** – a symbol chart with real DMC thread colours, a stitched preview and progress tracking.
- **Paint by numbers** – numbered areas, a colour key, a painted preview and a printable outline sheet, optionally matched to the paints you own.

Every export (PNG and printed pages) carries a small grey “Made with CraftDora” label in a corner.

## Cross-stitch features

**From photo to pattern**
- Open any image (JPEG, PNG, HEIC, …) or simply drag it onto the window
- Set the **width in stitches** (10–300) and the **number of colours** (2–40)
- **Shape:** original aspect ratio, **square (1:1)** or **circle** – drag and zoom to choose the crop
- **Image adjustments:** vibrance, contrast, highlights and shadows, applied *before* colour reduction, so thread choices follow your edits
- **Stray stitch reduction** – removes lonely single stitches that are tedious to sew

**Real thread colours**
- Matches every colour to the closest of **454 DMC threads**, using the CIEDE2000 colour-difference formula, which is designed to follow human perception
- Thread list with DMC code, name and stitch count – one click copies it as a shopping list

**Clear, printable charts**
- Every colour gets its own **distinct symbol** (●, ■, ▲, ◆, ★ …), so the chart works in colour *and* in black-and-white
- Bold lines every 10 stitches, row and column numbers, centre markers
- Export as **PNG** or as a **printable A4 PDF** – page 1 is an overview with the key, followed by the chart split into numbered pages
- Estimated finished size on 14-count Aida

**See it before you stitch it**
- **Preview** shows roughly how the finished piece will look: shaded cross stitches on Aida fabric, circles shown in a wooden hoop

**Track your progress**
- **Progress** view: click or drag over finished stitches, or mark a whole connected colour area with a single click
- Finished areas fade away, so only what's left is visible – press **⌘K** to show them again with a green tick
- Highlight one colour at a time, mark a whole colour as done, undo with **⌘Z**
- Progress is saved automatically and restored when you reopen the same image with the same settings

## Paint-by-numbers features (web)

- **Canvas size presets** – 30 × 30, 30 × 40, 40 × 50, 50 × 70 cm, A4, A3 (portrait or landscape) or the original ratio, with draggable crop and crop zoom
- **Number of colours** (4–36) and **detail level** (1–10): the photo is smoothed while keeping edges, colours are reduced with k-means in Lab colour space, and areas too small or too thin to paint are merged into their neighbours
- **Numbers at the most interior point** of every area, so they sit comfortably inside it
- **Colour key** with the share of the picture per colour, a **painted preview** with a canvas texture, and the **outline sheet**
- **Your own paint stash** – there is no open database of paint colours, so you can build your own: name, brand, paint type and colour (picker, or picked from a photo of a swatch). When switched on, every colour is matched to the closest paint you own (CIEDE2000). The stash can be exported and imported as JSON.
- **Progress** – tap the areas you have painted and they fill with their colour (or fade away), highlight one colour to see where it goes, mark a whole colour, undo
- **Export** – outline sheet with key or painted preview as PNG; **Print / PDF** on A4 or A3: the outline sheet fitted to the paper, then the colour key with a painted reference

## Studio features (web)

- **Start screen** with recent projects (thumbnail, progress) – reopen a project and carry on where you left off. Projects, photos and progress are stored only in your browser.
- **The whole window is your canvas**; settings live in floating panels that you can drag, fold away and close – their positions are remembered, and one button puts them all back in place.
- **Touch-friendly** – pinch to zoom, two fingers to move, one finger to mark, a bottom toolbar within thumb reach; on phones the panels open as bottom sheets. Works well on iPad.
- Light and dark mode (automatic or manual), English and Hungarian (automatic or manual).

**Everything else**
- English and Hungarian interface (follows your system language; can be changed at the top right)
- Runs in any modern browser, or as a desktop app for Mac and Windows
- 100% offline – no account, no tracking, no network access

## Screenshots

The screenshots show the web version.

### Start screen

<p align="center">
  <img src="docs/screenshot-studio-start.jpg" alt="CraftDora start screen: the Cross-stitch and Paint by numbers cards and recent projects with thumbnails and progress">
  <br><em>Choose a craft or carry on with a recent project</em>
</p>

### Cross-stitch

<p align="center">
  <img src="docs/screenshot-pattern.jpg" alt="Cross-stitch workspace: the chart with symbols, grid numbers and the DMC key on the canvas, pattern settings in a floating panel on the left and the thread list on the right">
  <br><em>Pattern view – the chart on the canvas, settings and threads in floating panels</em>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshot-preview.jpg" alt="Stitched preview: shaded cross stitches on Aida fabric"></td>
    <td width="50%"><img src="docs/screenshot-progress.jpg" alt="Progress view: finished colours have faded away, only the remaining stitches are visible; the thread list shows progress per colour"></td>
  </tr>
  <tr>
    <td align="center"><em>Preview – roughly how it will look stitched</em></td>
    <td align="center"><em>Progress – finished areas fade away</em></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshot-threads.jpg" width="320" alt="Thread list with DMC codes, names and stitch counts">
  <br><em>Thread list with DMC codes and stitch counts</em>
</p>

### Paint by numbers

<table>
  <tr>
    <td width="50%"><img src="docs/screenshot-pbn-outline.jpg" alt="Paint-by-numbers outline view: numbered areas and the colour key"></td>
    <td width="50%"><img src="docs/screenshot-pbn-painted.jpg" alt="Painted preview of the same picture with a canvas texture"></td>
  </tr>
  <tr>
    <td align="center"><em>Outline – numbered areas and the colour key</em></td>
    <td align="center"><em>Painted – how the finished painting will look</em></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshot-studio-paint-by-numbers.jpg" alt="Paint-by-numbers Progress view: painted areas filled with their colours, the colour key with progress per colour">
  <br><em>Progress – tap the areas you have painted</em>
</p>

<p align="center"><sub>Photos in the screenshots © Zsolt Hoffmann</sub></p>

## Examples

**How much detail? It's up to you.** The same photo at two widths – fewer stitches make a quicker, bolder project; more stitches capture fine detail:

<table>
  <tr>
    <td width="50%"><img src="docs/example-80-stitches.jpg" alt="Stitched preview of a car photo at 80 stitches wide – bold, simplified shapes"></td>
    <td width="50%"><img src="docs/example-300-stitches.jpg" alt="Stitched preview of the same car photo at 300 stitches wide – fine detail"></td>
  </tr>
  <tr>
    <td align="center"><em>80 × 80 stitches (≈ 14.5 cm on 14-count Aida)</em></td>
    <td align="center"><em>300 × 300 stitches (≈ 54 cm on 14-count Aida)</em></td>
  </tr>
</table>

**Subtle shades, clearly separated.** Even with 28 DMC colours of similar browns and greys, every thread has its own symbol, so the chart stays easy to follow:

<p align="center">
  <img src="docs/example-28-colours.png" alt="Full 80 × 80 chart with 28 DMC thread colours, each with a distinct symbol, and the key with stitch counts">
</p>

<p align="center"><sub>Sample photos © Zsolt Hoffmann – see more of my photography at <a href="https://zsolthoffmann.com">zsolthoffmann.com</a> and on Instagram <a href="https://www.instagram.com/zsolthoffmanncom">@zsolthoffmanncom</a></sub></p>

## Use it in your browser (Windows, Mac, Linux, iPad)

Open **[zsohoffmann.github.io/CraftDora](https://zsohoffmann.github.io/CraftDora/)** – that's it. The browser version and the desktop apps are the same studio with the same features.

- **Your photos never leave your device.** Everything is processed inside your browser; nothing is uploaded.
- **Works offline.** Once the page has loaded, you don't need an internet connection. You can also save the page (*File → Save Page As…*, or download [`docs/index.html`](docs/index.html)) and open the file from your computer any time.
- **Export** a PNG, or use **Print / PDF** and choose *Save as PDF* in your browser's print dialog.
- Your projects, paint stash and progress are saved in the browser you use. Clearing your browser data also clears them – export your paint stash as JSON if you want a backup.
- Works best in an up-to-date Chrome, Edge, Firefox or Safari. HEIC photos open in Safari; in other browsers, use JPEG or PNG.

## Download the desktop app (Mac and Windows)

The desktop apps are the same studio in its own window – handy if you prefer an app icon to a browser tab. Everything works offline, and your projects, paint stash and progress are kept by the app.

Download the file for your computer from the [**Releases**](../../releases) page:

| | File | Requirements |
|---|---|---|
| **Mac** | `CraftDora-mac.dmg` | macOS 12 Monterey or later – Apple silicon **and** Intel |
| **Windows** | `CraftDora-windows.exe` | Windows 10 or 11 (64-bit), with the Microsoft Edge WebView2 Runtime, which Windows 11 and up-to-date Windows 10 already include |

**Mac:** open the DMG and drag **CraftDora** into your **Applications** folder. **The first time you open it, macOS will warn you** that it can't verify the app. This is expected: CraftDora is a free, independent project and isn't signed with a paid Apple Developer ID. To open it anyway:
- **macOS 15 Sequoia and later:** try to open CraftDora once, then go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway** next to the CraftDora message. Confirm with your password.
- **macOS 12–14:** right-click (or Control-click) CraftDora in Applications, choose **Open**, then click **Open** in the dialog.
- **Or, in Terminal:**
  ```bash
  xattr -dr com.apple.quarantine /Applications/CraftDora.app
  ```

**Windows:** the EXE is a single file – no installation needed; put it wherever you like and double-click it. Windows SmartScreen may say *“Windows protected your PC”*, because the app isn't signed with a paid certificate: click **More info → Run anyway**.

You only need to do this once. The full source code is right here, so you can check exactly what the apps do – or build them yourself.

## Build from source

**Desktop apps.** The GitHub Actions workflow [`.github/workflows/desktop.yml`](.github/workflows/desktop.yml) builds both from the web studio: open the **Actions** tab, choose **Desktop apps → Run workflow**, and download the files from the finished run. Pushing a tag such as `v2.0` also creates a draft release with both files.

- **Mac**, on a Mac with the Xcode Command Line Tools (`xcode-select --install`): `bash desktop/macos/build.sh` creates `desktop/macos/build/CraftDora-mac.dmg`. The app is a small Swift/WebKit window around the studio ([`desktop/macos`](desktop/macos)).
- **Windows**, with the .NET 8 SDK: `python web/build.py` and then `dotnet publish desktop/windows/CraftDora.csproj -c Release -o out` creates `out/CraftDora.exe`. The app is a small WebView2 window around the studio ([`desktop/windows`](desktop/windows)).

Apps you build yourself don't trigger the Gatekeeper warning on your own Mac.

**The classic native Mac app.** The original SwiftUI cross-stitch app (version 1) is still in the repository root. Build it with `bash build.sh` (or double-click **`Build DMG.command`**); it creates `build/CraftDora.app` and `build/CraftDora.dmg`.

### Working on the web version

The web app is a single, self-contained file: [`docs/index.html`](docs/index.html). It is generated from readable sources – edit those, then rebuild:

```
web/template.html   page structure and styles
web/src/*.js        engines (cross-stitch, paint by numbers), renderers and UI
web/assets/icon.png app icon (embedded as a data URI)
web/build.py        assembles docs/index.html
```

```bash
python3 web/build.py
```

## How to use

**Paint by numbers (web):** choose *Paint by numbers* on the start screen, open a photo, pick a canvas size and drag the crop, then set the number of colours and the detail level. Check the *Painted* view, print the outline sheet, and mark the areas you have painted in *Progress*. To use your own paints, open *My paint stash…*, add them, and switch on *Match to my paints*.

**Cross-stitch:**


1. **Open an image** – click *Open Image…* (⌘O) or drop a photo onto the window.
2. **Choose the shape** – Original, Square or Circle. For square and circle, drag the frame on the thumbnail and use *Crop zoom* to pick the part you want.
3. **Set the size and colours** – the width in stitches decides the finished size (see the estimate in the Pattern panel); fewer colours means an easier project.
4. **Fine-tune the image** – vibrance, contrast, highlights and shadows. Faded or hazy photos often benefit from +15–25% contrast.
5. **Check the Preview** to see how it will look stitched.
6. **Export** – *PNG…* (⌘S) or *PDF…* (⌘E) for printing. Copy the thread list for shopping.
7. **Stitch!** Switch to **Progress** and mark what you've finished as you go.

**Tips**
- Simple subjects with clear shapes and good contrast give the best results: portraits with a plain background, flowers, pets, logos and pixel art.
- On 14-count Aida, 100 stitches are about 18 cm (7 in).
- Screens and threads never match perfectly – compare with a real DMC colour card before buying.

## Privacy

CraftDora never sends anything over the internet. Your images are processed only on your own device – in the desktop app or inside your browser – and are never uploaded anywhere. The only data it stores is your progress, your recent projects, your paint stash and a few preferences, in the browser's or the app's own storage (local storage and IndexedDB).

## How CraftDora was made

CraftDora is my idea and my project – the concept, the features, the look and every design decision come from me, a photographer with a clear picture of what the cross-stitch community could use.

I also used Claude, Anthropic's AI assistant, while building it.

## Please credit & share ❤️

CraftDora is free, and it will stay free. I'm an independent photographer, not a company, so the best way to support the project is to **help it reach people**:

- ⭐ **Star this repository** – it helps others find it.
- 🧵 **Share what you make!** If you post a pattern or a finished piece made with CraftDora, I'd be really grateful for a mention, for example:
  > Pattern made with **CraftDora** by Zsolt Hoffmann – zsolthoffmann.com

  On Instagram, tag **[@zsolthoffmanncom](https://www.instagram.com/zsolthoffmanncom)** and use the hashtag **#CraftDora**, so I can find and admire your work.
- 💬 **Tell a friend** or share it in your favourite cross-stitch group.
- ☕ **[Buy me a coffee](https://buymeacoffee.com/zsolthoffmann)** – if you find CraftDora useful in your work and you are able to, you can support me with the price of a coffee.

For someone working on their own, every mention means a lot. Thank you!

## About me – Zsolt Hoffmann, photographer

When I'm not building tools like this, I'm behind the camera. If you enjoy images – the kind that might even become your next cross-stitch project – please visit my portfolio at **[zsolthoffmann.com](https://zsolthoffmann.com)** and follow me on Instagram at **[@zsolthoffmanncom](https://www.instagram.com/zsolthoffmanncom)**. I'd love to have you there.

## Feedback & contributing

Found a bug or have an idea? Please open an [issue](../../issues). Pull requests are welcome too, especially translations into more languages.

CraftDora is a personal, non-commercial project maintained in my free time, so replies may take a little while – thank you for your patience.

## License

**CraftDora** © 2026 Zsolt Hoffmann – [zsolthoffmann.com](https://zsolthoffmann.com)

CraftDora is free software, licensed under the **GNU General Public License v3.0** – see [LICENSE](LICENSE). You may use, study, share and modify it. If you distribute it or a modified version, you must keep the copyright notice and release your changes under the same licence.

The DMC thread colour data comes from [sharlagelfand/dmc](https://github.com/sharlagelfand/dmc) (MIT licence) – see [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).

*“DMC” is a trademark of DMC Corporation. CraftDora is not affiliated with, endorsed by or sponsored by DMC Corporation.*
