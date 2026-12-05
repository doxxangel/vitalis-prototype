# Vitalis Innovation assistant – prototype

A clickable prototype of an assistant that helps family members of older people find Vitalis care innovations.
Static site: plain HTML, CSS and JavaScript. No build step, no backend.

## Files
- `index.html` – page structure
- `styles.css` – Vitalis styling (colours from vitalis.nl, Barlow font as a stand-in for DIN Pro)
- `data.js` – the 10 innovations, themes and example questions. **Edit texts and keywords here.**
- `app.js` – the scripted chatbot, cards, saving, detail pop-up and request form

## How the "AI" works
It's scripted, not a real AI. The assistant looks for keywords in what the user types (see `keywords` in `data.js`)
and shows the best-matching innovations. If nothing matches, it asks the user to pick a theme.
The request form only *shows* a confirmation: **nothing is sent or stored.**

The "How does it work?" texts are prototype copy, so check them with the Vitalis innovation team before showing them to real users.

## Run locally
Open `index.html` in a browser, or run `npx serve .` in this folder.

## Deploy on Vercel
**Option A – via GitHub (easiest to update later)**
1. Create a new GitHub repository and upload these files (the files themselves, not the folder around them).
2. Go to vercel.com → Add New → Project → import the repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Click **Deploy**.

**Option B – via the command line**
1. Install Node.js, then in this folder run: `npx vercel`
2. Log in, accept the defaults, and Vercel gives you a link. Use `npx vercel --prod` for the final link.
