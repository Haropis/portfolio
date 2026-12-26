# Haropis portfolio

A static site with no packages to install. Words and project details live in `content/`, images in `public/images/`, and `node build.mjs` turns them into the pages in `dist/`.

## Edit the site

Open `/admin/` on the live site, for example `https://haropis.thedesignguild.xyz/admin/`.

The first time, choose **Sign In with Token**. The link in that window opens GitHub with the right permissions already chosen. Limit the token to this repository, give it an expiry date, and paste it back into the window. It stays in that browser, so use your own computer and treat it like a password. When it expires, make another one.

What you can change:

- **Projects**: add, edit, reorder, hide or delete them. A project appears on the site once **Show on the site** is on. **Feature on the home page** puts it on the front.
- **Contact and site details**: email, phone, WhatsApp, resume link, social links, background, highlight colour, web address and share image.
- **Home page, Services page, About page, Contact page**: the words, the portrait, your experience and your tools.
- **Disciplines**: names, pictures and everything on each service's own page.

Every save is a commit to `main`, and the site updates a minute or two later. Progress is in the Actions tab. To undo a save, revert its commit on GitHub.

Images are converted to WebP and shrunk to 1600px wide when you upload them. Put long videos on YouTube or Vimeo and paste the address.

The repository is public, so hidden projects are off the site but their files can still be read on GitHub. Don't upload work that is under an NDA.

The editor is [Sveltia CMS](https://sveltiacms.app) 5.7.5, stored in `public/admin/`, and its fields are set in `public/admin/config.yml`.

## See it on your computer

Run `node build.mjs`, then `npx serve dist`.

## Go live on haropis.thedesignguild.xyz

The main address, `thedesignguild.xyz`, belongs to The Design Guild's own website, which has its own repository.

1. Verify `thedesignguild.xyz` for the GitHub account that owns this repository (account Settings, then Pages, then **Add a domain**). GitHub shows a TXT record to add in Namecheap. Keep that record, because it stops anyone else using the domain or its subdomains on GitHub Pages.
2. In this repository, open Settings, then Pages. Source should be **GitHub Actions**. Under Custom domain, enter `haropis.thedesignguild.xyz` and save.
3. In Namecheap, open Domain List, Manage, Advanced DNS, and add:

   | Type | Host | Value |
   | --- | --- | --- |
   | CNAME | haropis | `haropis.github.io` |

   Leave the other records alone.
4. When GitHub shows the DNS check as passed, turn on **Enforce HTTPS**. GitHub makes and renews the certificate for free. Both steps can take up to 24 hours.
