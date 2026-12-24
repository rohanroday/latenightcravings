# Late Night Cravings

Landing page for a late-night food delivery kitchen in Gangtok. Plain HTML, CSS and JavaScript: nothing to install, nothing to build.

**To open it:** double-click `Open website.bat`. It needs Python, and the page runs at http://localhost:8080. Double-clicking `index.html` won't work, because browsers block script modules on files opened that way.

## Folders

| Folder | What it is |
|---|---|
| `website/` | The site. This folder, and only this folder, goes online |
| `tests/` | Checks for prices, cart, phone numbers, opening hours and the WhatsApp message. Run `node --test` |
| `design/` | Designs, notes and the approved preview. Never goes online |
| `resources/` | The original menu, posters and photos |

## Common changes

| To change | Edit |
|---|---|
| A dish, price or combo | `website/js/data/menu.js` |
| Phone numbers or opening hours | `website/js/data/shop.js` (also search `index.html` for the number and "4:00 AM") |
| Colours and fonts | `website/styles/tokens.css` |
| The WhatsApp message | `website/js/lib/whatsapp.js` |

**Scrolling feel:** `GLIDE` in `website/js/motion/smooth-scroll.js`. Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis) 1.3.32 (MIT licence), kept in `website/js/vendor/`. In Next.js, delete that copy and run `npm install lenis`.

## Moving to Next.js later

The code is split so most of it moves without being rewritten.

| Now | In Next.js | Work needed |
|---|---|---|
| `website/js/data/` | database tables, read on the server | Seed the tables from these files |
| `website/js/lib/` | `src/lib/` | None. No page code in here, except that `storage.js` runs only in the browser |
| `website/js/components/` | `src/components/` | Rewrite as React components, same names |
| `website/js/motion/` | `src/motion/` | Call the same functions from `useEffect` and add clean-up |
| `website/styles/` | `src/styles/` | None, import them in the layout |
| `website/images/` | `public/images/` | None |
| `website/index.html` | `src/app/layout.tsx` and `page.tsx` | Split up section by section |

Tables the site will need: `products`, `combos`, `settings`, `subscribers` (phone, verified time, consent time, stopped time) and `otp_codes` (phone, hashed code, expiry, tries).

**Real WhatsApp codes:** only `website/js/lib/otp.js` changes. The code must be made, sent and checked on the server, with limits on how often one number or visitor can ask. Right now the code is always 1234, no message is sent, and verified numbers stay in the visitor's own browser.

## Before it goes online

- Get the shop's yes, and its answers to the list in `design/page-map.md` (offers, hours, delivery charges, photo rights).
- In `index.html`, find `DEPLOY STEP`: remove the `noindex` line, and use full web addresses for the sharing picture.
- Connect the real WhatsApp code, or remove the pop-up. Don't collect numbers with the demo code.
- Add a short privacy note saying what the numbers are used for and how to stop messages.
