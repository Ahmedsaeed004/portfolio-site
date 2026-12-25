# Ahmed Elsaeed — freelance portfolio site

Arabic (RTL) one-page site for a freelance web developer in Mansoura, Egypt. It sells three services: building small business websites, running a business's Facebook page, and testing websites (manual QA) with a written report. A second page shows three sample QA reports.

**Live:** https://ahmed-elsaeed.pages.dev
**QA reports page:** https://ahmed-elsaeed.pages.dev/reports.html

![The portfolio home page](img/preview.png)

## What's on it

- **Websites** — the services block, two sample builds with screenshots (Kings Gym and Raven Store) and two site packages (five pages, five pages plus an admin panel)
- **Testing** — a QA package with a real bug report shown inline and a link to the full set of three
- **Why me** — three short promises: hand over the whole thing, explain every step, say what I can't do before starting
- **Contact** — a WhatsApp button in every section that opens a chat with a prefilled Arabic message, plus the phone number and email in the footer

`reports.html` holds the three bug reports: a title, the environment, steps to reproduce, actual result, expected result and a severity for each.

## Stack

| Layer | Used |
|---|---|
| Markup | HTML5, Arabic first, `dir="rtl"` |
| Styles | Hand-written CSS, no framework, no build step |
| Behaviour | A small amount of vanilla JavaScript (nav, scroll reveal) |
| Fonts | IBM Plex Sans Arabic (Google Fonts) |
| Hosting | Static files on Cloudflare Pages |

## Files

```
index.html      the main page
reports.html    three sample QA bug reports
styles.css      all styles for both pages
favicon.svg     the mark
img/            screenshots used on the page
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Notes

- Mobile-first, Arabic RTL, single accent colour, no images besides the two screenshots.
- The phone number and email in the footer are the owner's and are meant to be public.
- Nothing on the page is generated at build time; what you see in the files is what the live site serves.
