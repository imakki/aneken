# aneken.vercel.app

My portfolio: plain HTML, CSS and JavaScript, with no build step.

- `site/main.js` has the two demos. One measures dropped frames live while a list scrolls. The other checks a sentence's numbers and names against the page.
- `site/sw.js` removes the previous site's offline worker, so returning visitors see this version.
- `vercel.json` tells Vercel to serve `site/` as it is, and redirects old links.

Run it locally: `python3 -m http.server -d site 4455`
