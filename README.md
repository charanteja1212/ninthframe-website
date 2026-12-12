# Ninth Frame Studios — ninthframe.in

Static site, no build step: `index.html`, `assets/css/site.css`, `assets/js/site.js`, self-hosted fonts in `assets/fonts/`.

Add a video: put `name.mp4` (720p, H.264, faststart) and `name.jpg` (poster) in `media/` on main,
then add one line to the `VIDEOS` list at the top of `assets/js/site.js` (cat: stay, travel, food, school, beauty, brand; `wide: true` for 16:9).

Deploy: Hostinger serves the Git checkout of `main` from public_html/site (root .htaccess rewrites /, /assets, /media into it); to update, push to main and run a Git deploy (pull) of directory `site` and the `deploy` branch (site.zip) into `_release/`.
