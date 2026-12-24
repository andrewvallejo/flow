<p align="center">
  <img src="src/app/icon.svg" width="96" alt="Flow logo" />
</p>

<h1 align="center">Flow</h1>
<p align="center"><em>Designed for flow — sleek, modern navigation for smooth form building.</em></p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployed-Vercel-000?style=for-the-badge&logo=vercel&logoColor=white" />
</p>

<p align="center">
  <sub>Live preview</sub>
  <br />
  <a href="https://flow-av.vercel.app" target="_blank"><code>flow-av.vercel.app</code></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/night.webp" />
    <img src="docs/day.webp" alt="The Firing page is dragged to the front of the bar and back while the sheets above it rearrange" />
  </picture>
</p>

---

## Features

- **Pages you can see**

    - Every page is a sheet of paper above the bar, in the same order as its chip
    - Pick a page from the bar, click a sheet, or swipe; the bar and the sheets follow each other
    - The page is in the URL, so a reload keeps your place and the browser's Back returns to the last one

- **Add Pages**

    - Use the “Add page” button to add a page to the end
    - Insert a page between two others with the "+" in the gap

- **Drag-and-Drop Reordering**

    - Drag a chip and the sheets rearrange while you are still holding it
    - On a touch screen, hold a chip for a moment before dragging

- **Context Menu**

    - **Rename**, **Duplicate**, **Move left**, **Move right**, **Set as first page**, **Copy link** and **Delete**
    - Open it with "⋯" or a right click

- **Undo and Saving**

    - Undo takes back the last change, and a deleted page can be restored from its notice
    - Pages are saved in your browser, so a link to a page you added only opens there
    - “Reset sample” brings the sample form back

- **Day and Night**

    - Starts from your system setting and remembers your choice

---

## Keyboard

| Key                     | Does                                                            |
| ----------------------- | --------------------------------------------------------------- |
| `←` `→`, `Home`, `End`  | Move between pages in the bar                                   |
| `Enter`                 | Show the focused page                                           |
| `Space`                 | Pick up a page; arrows move it, `Space` drops it, `Esc` cancels |
| `Alt` + `←` `→`         | Move the page one place                                         |
| `F2`                    | Rename (`Enter` saves, `Esc` cancels)                           |
| `Delete` or `Backspace` | Delete the page                                                 |
| `Shift` + `F10`         | Open the page menu                                              |
| `⌘` / `Ctrl` + `Z`      | Undo                                                            |

---

## How It's Built

One hook, `usePages`, owns the pages, the selection, undo, saving and history.
The bar, the sheets, the menu and the keyboard all call its commands and show its one list.
dnd-kit moves the chips and Motion moves the paper, measured on screen so the sheet you hold stays put.
The sample form is a made-up pottery studio; its fields can be typed in but are not saved.

---

## Getting Started

Install dependencies and start the development server:

```bash
# With pnpm (preferred)

pnpm install
pnpm dev
```

<details>
  <summary><strong>Or use yarn or npm</strong></summary>

  <br>

  <pre>
  <code>
  # With yarn
  yarn install
  yarn dev

  # With npm
  npm install
  npm run dev
  </code>
  </pre>

</details>

---

## Project Info

<div align="center">

Flow was created as part of a take-home assessment. The goal was to build a dynamic task bar where users can create pages in multiple ways and reorder them via drag and drop. Functionality of the settings was not a requirement.

<sup>It demonstrates interactive UI patterns without backend integration. All functionality is handled client-side, and pages are saved in the browser's local storage.</sup>

</div>
