# JDU Tech Labs

**A technology company.** JDU Tech Labs builds websites, Telegram and WhatsApp bots, automation, writing and permission-based website security checks.

Built with HTML, CSS and vanilla JavaScript. No build step or backend is required.

Live URL: https://jdutechlabs.indevs.in/

## Preview locally

From this directory, run:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080.

## Main site pages

| Page | Purpose |
| --- | --- |
| `index.html` | Company homepage, capabilities, selected demos, web package starting prices and contact CTA |
| `services.html` | Overview of all four capability areas |
| `web-studio.html` | Website services, packages and all seven concept demos |
| `ai-automation.html` | Conversational bots and workflow automation |
| `security-research.html` | Permission-based website security checks |
| `about-contact.html` | Company philosophy and contact channels |

## Interactive concept demos

| Page | Experience |
| --- | --- |
| `demo-bakery.html` | Butter & Crumb artisan bakery |
| `demo-restaurant.html` | The Flame Grill restaurant |
| `demo-realestate.html` | Prestige Properties real estate |
| `demo-ecommerce.html` | VELVET streetwear store |
| `demo-fashion.html` | MAISON fashion boutique |
| `demo-barber.html` | Blade & Style barbershop |
| `demo-fitness.html` | IronHouse fitness studio |

Demo brands, products, prices, property listings and booking details are illustrative concepts, not live businesses or inventory.

## Editing

- `styles.css`: core design tokens, layout primitives, shared site styling and responsive rules.
- `pages.css`: redesign components and page-specific responsive layouts.
- `site.js`: accessible mobile navigation, active page indicator and optional category filters.
- `assets/js/pricing.js`: automatic country detection, cached geo/FX rates and live currency formatting for package and demo prices.
- `assets/icons/`: local monochrome social icon SVGs (Facebook, GitHub, Instagram, Telegram, X, YouTube).
- `demo.css`: shared demo layout, interactive states and icon styling.
- `demo-themes.css`: seven distinct `body[data-demo="..."]` art-direction themes.
- `demo-data.js`: demo content, images, products, services, NGN base prices and business information.
- `demo.js`: shared demo rendering, currency-aware pricing, product filtering, bags, quick view, property search, shortlists and inquiry flows.
- `fx.js`: fine-pointer glow and card tilt effects only.
- `theme-init.js`, `theme-toggle.js`, `theme.css`: saved/system theme selection and demo theme palettes.
- `favicon.svg`: JDU robot logo.

## Preserved demo interactions

- Store bags support quantities, item removal, size selection and calculated subtotals. Bags are saved separately per demo in browser storage under the `jdu-` prefix.
- Checkout and inquiry forms assemble a message, copy it to the clipboard and open a Telegram DM with `@JDUtechlabsCEO`. They do not collect payment or create a server-side order.
- Booking and inquiry forms validate required fields and include entered details in the prepared message.
- Property search filters the illustrative catalog by keyword, type and price. Favorite properties are saved locally on the device.
- The demos do not require authentication, a database or geolocation.
- All demo inquiries go to JDU Tech Labs on Telegram.

## Pricing and social links

- Website packages start from ₦50,000 ($50), ₦80,000 ($80) and ₦250,000 ($300) as shown at https://jdutechlabs.indevs.in/. Domain, hosting, database and third-party fees are extra and quoted first.
- Prices automatically follow the visitor's country (NGN for Nigeria, USD for the US, converted approximate local currency elsewhere). Hidden testing overrides: `?country=NG`, `?country=US`, `?currency=EUR`. No country selector is shown.
- Social links are shown with local SVG icons in the header, footer, contact section and demos: Facebook (`1AGTYxvbGn`), GitHub (`jdutechlabs`), Instagram (`jdutechlabsceo`), Telegram (`jdusupporbot`), X (`jdutechlabsceo`) and YouTube (`@jdutechlabs`).

## Contact

- Direct message: @JDUtechlabsCEO — https://t.me/JDUtechlabsCEO
- Bot: @JDUtechlabs_bot — https://t.me/JDUtechlabs_bot
- Channel: @JDUtechlabs_HQ — https://t.me/JDUtechlabs_HQ

## Deployment

Deploy the repository root as a static site on Vercel. No install command, build command, environment variables or database configuration is required. Publish all HTML, CSS, JavaScript and SVG files together.


## Writing section

- `writing.html` is the writing portfolio index.
- `writing-article.html` contains the WhatsApp bot writing sample.
- `writing.css` contains responsive styles for the writing pages.
- Four matching SVG illustrations are stored in the site root as `writing-illustration-01-overwhelmed.svg`, `writing-illustration-02-welcome.svg`, `writing-illustration-03-cart.svg`, and `writing-illustration-04-order.svg`.

The Writing link is included in the main navigation and footer of the main site pages. The article contact button opens an email to `jdutechlabs@gmail.com`.
