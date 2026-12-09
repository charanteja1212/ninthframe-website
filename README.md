# Ninth Frame Studios — ninthframe.in

Static site, no build step: `index.html`, `assets/css/site.css`, `assets/js/site.js`, self-hosted fonts in `assets/fonts/`.

Add a video: put `name.mp4` (720p, H.264, faststart) and `name.jpg` (poster) in `media/` (the `media` branch),
then add one line to the `VIDEOS` list at the top of `assets/js/site.js` (cat: stay, travel, food, beauty, brand; `wide: true` for 16:9).

Deploy: Hostinger pulls the `media` branch into `media/` and the `deploy` branch (site.zip) into `_release/`.
