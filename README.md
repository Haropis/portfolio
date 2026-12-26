# The Design Guild

A static site with no packages to install. Words and project details live in `content/`, images in `public/images/`, and `node build.mjs` turns them into the pages in `dist/`.

## Edit the site

Open `/admin/` on the live site, for example `https://thedesignguild.xyz/admin/`.

The first time, choose **Sign In with Token**. The link in that window opens GitHub with the right permissions already chosen. Limit the token to this repository, give it an expiry date, and paste it back into the window. It stays in that browser, so use your own computer and treat it like a password. When it expires, make another one.

What you can change:

- **Projects**: add, edit, reorder, hide or delete them. A project appears on the site once **Show on the site** is on. **Feature on the home page** puts it on the front.
- **Contact and site details**: email, phone, WhatsApp, resume link, social links, the three brand colours, web address and share image.
- **Home page, Services page, Studio page, Contact page**: the words, the portrait, your experience and your tools.
- **Disciplines**: names, colours, pictures and everything on each service's own page.

Every save is a commit to `main`, and the site updates a minute or two later. Progress is in the Actions tab. To undo a save, revert its commit on GitHub.

Images are converted to WebP and shrunk to 1600px wide when you upload them. Put long videos on YouTube or Vimeo and paste the address.

The repository is public, so hidden projects are off the site but their files can still be read on GitHub. Don't upload work that is under an NDA.

The editor is [Sveltia CMS](https://sveltiacms.app) 5.7.5, stored in `public/admin/`, and its fields are set in `public/admin/config.yml`.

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
