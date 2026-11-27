# Wura Track (version 1)

Know your money. A simple finance tracker for business owners.

This version has: welcome screen, try-it-now guest mode with sample data, Home totals and a next-step nudge, add and delete income and expenses, currency choice, and install-to-phone support. Records are saved on the person's own device.

Not in this version: accounts, login, forgot password, backup, Grow features, Money Test.

## Put it online with Vercel

1. Make a new repository on GitHub (for example `wura-track`).
2. Upload everything inside this folder (index.html, styles.css, app.js, sw.js, manifest.webmanifest, icon.svg) to the repository root.
3. In Vercel, choose Add New, then Project, and import the repository.
4. Leave Framework Preset as "Other". Leave Build Command and Output Directory empty. Click Deploy.
5. Your site goes live at a vercel.app address. Add your own domain later under Settings, then Domains.

Every time you change a file on GitHub, Vercel redeploys automatically.

## Your own logo

`icon.svg` is a simple version of the logo. To use your Canva design, export it as a 512 by 512 PNG, add it to the folder as `icon-512.png`, and list it under `icons` in `manifest.webmanifest`.

