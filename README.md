# Haropis portfolio

A static site with no packages to install. Words and project details live in `content/`, images in `public/images/`, and `node build.mjs` turns them into the pages in `dist/`.

## Add a project

1. Put the images in `public/images/<project>/`. WebP or JPG, about 1600px wide, works well.
2. Copy a file in `content/projects/`, rename it, and change the words. The number at the start sets the order.
3. Push to `main`. GitHub rebuilds and publishes the site.

Main fields:

- `slug`: the web address, so `my-project` becomes `/work/my-project/`
- `disciplines`: any of `brand`, `packaging`, `social`, `print`, `uiux`, `motion`, `photo`
- `color`: the background colour of the project page
- `featured`: `true` shows it on the home page
- `cover`: `{ "src", "alt", "fit": "cover" or "contain" }`, or a wall of images with `{ "layout": "wall" (squares), "wall16" (16:9) or "stack" (banners), "items": [...], "alt" }`
- `blocks`: the page itself, from top to bottom

Block types: `text`, `image`, `grid`, `gallery`, `video`, `split`, `steps`, `list`. The ECMPCS file uses most of them. A video block looks like this, and `src` can also be a YouTube or Vimeo link:

    { "type": "video", "src": "my-project/reel.mp4", "poster": "my-project/reel.webp" }

## Hide the placeholders

In `content/site.json`, set `"showPlaceholders": false`. Every project marked `"placeholder": true` disappears from the site.

## See it on your computer

Run `node build.mjs`, then `npx serve dist`.

## Go live on thedesignguild.xyz

1. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**.
2. On the same page, enter `thedesignguild.xyz` under Custom domain and save. Do this before changing DNS.
3. In Namecheap, open Domain List, Manage, Advanced DNS. Delete any parking or redirect records for `@` and `www`, then add:

   | Type | Host | Value |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `haropis.github.io` |

   Leave any MX and TXT records alone, because they run your email.
4. When GitHub shows the DNS check as passed, turn on **Enforce HTTPS**. GitHub makes and renews the certificate for free. Both steps can take up to 24 hours.
