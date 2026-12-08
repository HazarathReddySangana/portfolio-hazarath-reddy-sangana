# Portfolio — Hazarath Reddy Sangana

Personal developer and data analyst portfolio for **Hazarath Reddy Sangana**, featuring a dark-navy theme, semantic HTML5 structure, responsive CSS layout, interactive contact form delivery, and live GitHub REST API integration.

---

## How It Is Built (Architecture & Tech Stack)

The project uses a clean, zero-build static architecture with separated concerns:

| File | Purpose |
| :--- | :--- |
| `index.html` | Semantic HTML5 page structure, section layout, inline SVG illustrations, and fallback repository cards. |
| `styles.css` | External stylesheet containing dark-navy CSS custom properties (`:root`), component styles, and responsive media queries across 19 organized sections. |
| `script.js` | Client-side JavaScript wrapped in an IIFE `(function () { ... })()` to keep the global scope clean while powering navigation, form delivery, heatmap rendering, and GitHub API calls. |
| `profile.jpg` | Local profile photo rendered in the hero section with a GitHub avatar fallback. |
| `README.md` | Project documentation covering architecture, HTML tags, JavaScript functions, and error fixes. |

### Key Design Choices
- **Typography & Theme:** Uses Google Fonts (`Manrope`) and CSS variables (`--bg`, `--surface`, `--line`, `--ink`, `--muted`, `--indigo`, `--teal`, `--amber`) defined in `styles.css`.
- **No Build Step Required:** Pure HTML5, CSS3, and ES5-compatible JavaScript (`var`, `.then()` Promises, `fetch`) so it runs directly in any modern browser or static host such as GitHub Pages.

---

## HTML Tags & Semantic Structure (`index.html`)

The page uses semantic HTML5 landmarks and accessible attributes (`aria-label`, `aria-expanded`, `aria-controls`, `role="status"`, `role="img"`):

| HTML Tag | Where Used & Purpose |
| :--- | :--- |
| `<!doctype html>` & `<html lang="en">` | Declares HTML5 standard mode and English page language. |
| `<head>`, `<meta>`, `<title>`, `<link>` | Sets UTF-8 encoding, responsive viewport (`viewport-fit=cover`), SEO description, Google Font `Manrope`, and links `styles.css`. |
| `<aside class="top-banner">` | Top announcement bar showing open job roles and location/phone details. |
| `<nav class="top">` | Sticky navigation bar with brand link, mobile `#burger` `<button>`, and `#menu` anchor links. |
| `<main>` | Wraps all primary page content between `<nav>` and `<footer>`. |
| `<section id="...">` | Divides content into clear landmarks: `#home` (Hero), Connect banner, `#about` (About & Education), `#experience` (Internship), `#skills` (Technical Skills), `#projects` (Featured Projects), `#certifications`, `#github` (GitHub Activity & API), and `#contact` (Contact Info & Form). |
| `<article class="card">` | Represents each self-contained project card inside `#projects`. |
| `<ol class="track">` & `<ul class="logos">`, `<ul class="stack">` | Ordered lists for Education/Experience timelines and unordered lists for skill badges and project tech stacks. |
| `<svg>` | Crisp inline vector icons (navigation, email, GitHub, LinkedIn) and custom project cover illustrations. |
| `<img id="userAvatar">` | Renders `profile.jpg` with `alt` text and an `onerror` fallback URL. |
| `<form id="cf" novalidate>`, `<label>`, `<input>`, `<textarea>`, `<button>` | Accessible contact form with custom JavaScript validation and `#fstatus` live status paragraph. |
| `<footer>` | Bottom bar displaying copyright and GitHub REST API attribution. |
| `<script src="script.js">` | Loaded at the end of `<body>` so all DOM elements exist before JavaScript executes. |

---

## How the Functions Work (`script.js`)

All interactive features live in `script.js` and are divided into four modules:

1. **Mobile Burger Menu Toggle**
   - Listens for clicks on `#burger` and toggles the `.open` class on `#menu`.
   - Updates `aria-expanded` (`true`/`false`) and `aria-label` (`Close menu`/`Open menu`) for screen-reader accessibility.
   - Automatically closes the drawer when any `<a>` navigation link inside `#menu` is clicked.

2. **Interactive Contact Form Handling (`#cf`)**
   - Prevents default page reload on submit (`e.preventDefault()`).
   - Trims inputs (`#cn`, `#ce`, `#cm`) and checks email format with `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
   - If invalid, applies the `.invalid` class, displays an error in `#fstatus`, and focuses the first invalid field.
   - Detects `window.location.protocol === 'file:'`: when opened locally as a file, it uses `showMailtoFallback()` to build a pre-filled `mailto:` link and open the user's email app.
   - When served over HTTP/HTTPS, sends an AJAX `POST` JSON request to `https://formsubmit.co/ajax/sanganahazarathreddy@gmail.com` using `fetch()`, disables the submit button while sending, and resets the form upon success.

3. **Contribution Calendar Heatmap Renderer (`#cal`)**
   - Loops through `52` weeks × `7` days (`364` cells) to generate `<i>` blocks with `data-l` intensity levels (`0` to `4`) matching the CSS heatmap colors (`--c0` to `--c4`).

4. **Live GitHub REST API Integration**
   - **Profile Stats (`https://api.github.com/users/HazarathReddySangana`):** Fetches live `public_repos` and `followers` counts and updates `#statRepos`, `#statFollowers`, and `#apiStatusText`.
   - **Latest Repositories (`https://api.github.com/users/HazarathReddySangana/repos?sort=updated&per_page=9`):** Fetches up to 9 recently updated repositories, maps programming languages to badge colors (`langColors`), truncates long descriptions to 90 characters, and populates `#repoContainer` and `#repoCountLabel`.

---

## Built-In Error Handling & How to Fix Common Errors

### Built-In Fallbacks in the Code
- **Missing Profile Image (`index.html`):** If `profile.jpg` fails to load, `onerror="this.src='https://avatars.githubusercontent.com/u/150320314?v=4';"` automatically swaps in the GitHub profile avatar.
- **Form Validation Errors (`script.js`):** Empty fields or malformed emails get the `.invalid` highlight, and an `input` event listener removes `.invalid` immediately as the user types.
- **Contact Form Network / `file://` Errors (`script.js`):** If `fetch()` to FormSubmit fails or the page is opened via `file://`, `showMailtoFallback()` catches the error, re-enables the submit button, and displays a clickable `mailto:` link so the user can still send their message.
- **GitHub API Failure or Rate Limit (`script.js`):** Both `fetch()` calls check `if (!res.ok) throw new Error(...)` and handle failures in `.catch()`. If GitHub's API is unreachable or rate-limited (60 unauthenticated requests/hour per IP), the page keeps the pre-rendered fallback numbers (`21` repos, `0` followers) and the 4 default repository cards inside `#repoContainer`.

### Troubleshooting Common Issues
1. **Styles or scripts are not loading:**
   - Ensure `index.html`, `styles.css`, `script.js`, and `profile.jpg` are in the **same directory** and filenames match exact case (`styles.css`, `script.js`).
   - Open Browser DevTools (`F12`) → **Console** / **Network** tab to verify status `200` for `styles.css` and `script.js`.
2. **Contact form opens email app instead of sending directly:**
   - Opening `index.html` directly from disk uses `file://`, where FormSubmit AJAX is bypassed by design. Serve the site over `http://localhost` or deploy to **GitHub Pages** (`https://`) for direct AJAX submission.
3. **GitHub Live Repositories show "Displaying 4 highlighted repositories":**
   - This happens when offline or when GitHub's unauthenticated API rate limit is exceeded. Check internet access or wait for the hourly rate limit window to reset.
4. **Git push or commit errors (e.g., `index.lock` or rejected push):**
   - Run `git status` to check staged files.
   - If a stale lock remains after an interrupted command, close any running git process and remove `.git/index.lock`.
   - If the remote has newer commits, run `git pull --rebase origin main` before `git push origin main`.

---

## Running Locally

You can preview the portfolio locally using Python or VS Code Live Server:

```bash
# Using Python 3 built-in HTTP server
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
