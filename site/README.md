# Story Shorts Hub (story blog)

A free, mobile-friendly story website for the full stories behind your videos.

## Put it online for free
**Netlify Drop (easiest, about 2 minutes):**
1. Open https://app.netlify.com/drop on a computer.
2. Drag this whole `site` folder onto the page.
3. You get a live link like `https://something.netlify.app`. Make a free account to keep it and rename it.

Cloudflare Pages also hosts static sites like this one for free.

## Before you share it
- In `contact.html`, replace `your-email@example.com` with the email you want readers to use.
- To rename the site, search all files for `Story Shorts Hub` and `Story<span>Shorts</span> Hub`.

## Add a new story
1. Copy `stories/vault-beneath-water.html` and give the copy a short new name, e.g. `stories/my-new-story.html`.
2. Change the title, description, image and story text inside it.
3. Put the cover image in `images/`.
4. In `index.html`, copy one `<a class="card">` block and point it at the new page.

## Ads (Google AdSense)
- AdSense needs your own domain (about $10 a year), 15 to 30 stories, and the About, Contact and Privacy pages already included here.
- Once approved, paste Google's `<script>` tag into the `<head>` of every page, and your ad unit code into the `<div class="ad-slot">` boxes.
