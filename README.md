# Ninth Frame Studios — ninthframe.in

Simple static site (no build step): `index.html`, `assets/css/site.css`, `assets/js/site.js`.

Add a video: put `name.mp4` (720p, faststart) and `name.jpg` (poster) in `media/`, then add one line to the `VIDEOS` list at the top of `assets/js/site.js` with its category (`travel`, `food`, `stay`, `beauty`, `brand`).

Deploy: zip the site into `site.zip` on the `deploy` branch; Hostinger pulls it into `_release/` and extracts it.
