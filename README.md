# TIMESCAPE - how this project is organised

Open `index.html` in your browser to see the website. No installation needed.

## Folders and files

| File | What it does (in plain English) |
| --- | --- |
| `index.html` | The whole page: every section, text and button. Start here. |
| `css/style.css` | Colours, fonts, sizes and spacing. Change a colour here and it changes on the site. |
| `css/responsive.css` | Extra rules so the site looks good on phones and tablets. |
| `js/loader.js` | The watch animation shown while the page loads (draws the dial marks, sets the hands to real time). |
| `js/store.js` | The shop: cart, wishlist, USD/PKR switch, search, filters and the live clock. |
| `js/navigation.js` | The side menu that slides in from the right. |
| `js/catalog.js` | The price list table. It follows the watch cards and the selected currency. |
| `js/checkout.js` | The demo checkout form (no real payment). |
| `js/contact.js` | Your phone number / email settings, the hero slider, WhatsApp links and the contact form. |
| `js/lightbox.js` | The full-screen photo viewer. |
| `js/product-modal.js` | The "View Details" popup: photo thumbnails, specs table and add-ons. |
| `js/experience.js` | The three craft chapters you can flip through. |
| `js/site-requirements.js` | Visit counter, live date/time ticker and "detect my location" button. |
| `assets/images/` | All the photos. |

## Easy changes

- **Change phone number, email, address or opening hours:** open `js/contact.js` and edit the `CONTACT` box at the top.
- **Change a price or product name:** open `index.html`, find the watch card and edit `data-price` / `data-name`.
- **Change the USD to PKR rate:** open `js/store.js` and edit `USD_TO_PKR`.
- **Change the main colours:** open `css/style.css` and edit the values at the top (`--site-primary`, `--site-background`, ...).

## Icons

Icons come from Font Awesome. In HTML they look like `<i class="fa-solid fa-xmark"></i>`.
Search any icon name at fontawesome.com/icons and copy its class.

## Tiny HTML dictionary

- `<div>` / `<section>` : a box that groups things together
- `<button>` : something you click
- `<a href="...">` : a link
- `class="..."` : a name so CSS can style it
- `id="..."` : a unique name so JavaScript can find it
- `data-price="1290"` : extra information stored on an element for JavaScript to read
