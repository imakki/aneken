# aneken.vercel.app

My portfolio: plain HTML, CSS and JavaScript, with no libraries. The layout is inspired by [Brittany Chiang's v4](https://v4.brittanychiang.com); the design and code here are my own.

The page changes colour as you scroll into each project, and each project acts itself out beside the text:

- **Closet** scores outfits with the app's own rules, ported to JavaScript in `site/closet.js`. The port gives the same scores as the app's Python engine.
- **RolePilot** runs its real fact check. `site/claims.js` is generated from the RolePilot repository: `node build-claims.mjs ../rolepilot`.
- **Lessons from Flipkart** re-create four bugs: a stuttering list you can test on your own device, a cart that vanished, a blank search screen and a page that depended on itself. None of it is Flipkart's code.

The resume opens as a sheet over the page, and the link still leads to the PDF without JavaScript. `/#resume` opens it directly. Its text lives in `site/index.html`, so change it there when the PDF changes.

The right rail times every frame while you scroll, and the footer reports any that were late. `site/sw.js` removes the previous site's offline worker.

Run it locally: `python3 -m http.server -d site 4455`
