# SNAKD_DEPLOYMENT.md

The site is plain files on GitHub Pages. Anything merged into `main` is live within about a minute. There is no build step, server, database or secret.

## Publish a pull request
GitHub → **Pull requests** → open it → **Merge pull request** → **Confirm**. Then open https://getsnacked.app/ on your phone (pull to refresh).

## Undo
Open the merged pull request → **Revert** → merge the new revert PR.

## Common edits (on github.com, pencil icon on `index.html`, then **Commit changes**)

| Change | What to edit |
|---|---|
| A price | Find the item's line (`data-id="..."`). Change the number in **both** `data-price="29"` and `>29 SAR<` on that line |
| Hide an item | Delete its whole `<button class="item" ...>...</button>` |
| Keeta store link | Search for `KEETA:`; replace `https://www.keeta-global.com/` with the store link, and change "اطلب من كيتا، ابحث عن / Order on Keeta, search" to "اطلب من / Order on" |
| Another app link | Edit the `href` in the `#apps` block |
| Happiness Box text/price | The `<section aria-labelledby="box-h">` block |

After any change to `assets/site.js` or images, change `VERSION` in `sw.js` (e.g. `snakd-v2`) so returning visitors get the new files.

## Checks after merging
1. robots.txt and sitemap.xml load
2. Paste the link into WhatsApp and check the preview image
3. Tap each app button on an iPhone and an Android phone
4. Google Search Console: add `getsnacked.app`, submit `sitemap.xml`
