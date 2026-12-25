# aneken.vercel.app

My portfolio: plain HTML, CSS and JavaScript, with no build step and no libraries. The layout is inspired by [Brittany Chiang's v4](https://v4.brittanychiang.com); the design and code here are my own.

- **The page times itself.** While you scroll, the right rail draws how long each frame took, and the footer reports any that were late.
- **The scroll story** acts out a rendering bug I fixed at work, then lets you run a version of it on your device.
- **The claim checker** strikes out numbers and names in a sentence that the page doesn't mention.
- **The graph** runs a depth-first search to order page parts, or to name the loop that blocks them.

`site/sw.js` removes the previous site's offline worker, so returning visitors see this version. `vercel.json` tells Vercel to serve `site/` as it is.

Run it locally: `python3 -m http.server -d site 4455`
