# aneken.vercel.app

My portfolio: plain HTML, CSS and JavaScript, with no libraries. The layout is inspired by [Brittany Chiang's v4](https://v4.brittanychiang.com); the design and code here are my own.

The page changes colour as you scroll into each project, and each project acts itself out beside the text:

- **Closet** scores outfits with the app's own rules, ported to JavaScript in `site/closet.js`. The port gives the same scores as the app's Python engine. The screenshots in `site/closet/` are the app's real screens, showing clothes from a real closet, used without any account details.
- **RolePilot** runs its real fact check. `site/claims.js` is generated from the RolePilot repository: `node build-claims.mjs ../rolepilot`.
- **Flipkart** recreates four bugs: a stuttering list you can test on your own device, a cart that emptied, a blank search screen and page parts that wait on each other. None of it is Flipkart's code.

The resume opens as a sheet over the page, and the link still leads to the PDF without JavaScript. `/#resume` opens it directly. Its text lives in `site/index.html`, so change it there when the PDF changes.

`site/sw.js` removes the previous site's offline worker.

Run it locally: `python3 -m http.server -d site 4455`
