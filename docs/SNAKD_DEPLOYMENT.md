# SNAKD_DEPLOYMENT.md

## Current static site (GitHub Pages)

- Anything merged to `main` goes live within about a minute. There is no build step.
- To ship `phase1-seo-foundation`: open the pull request on GitHub, review, **Merge**. Then check:
  1. https://getsnacked.app/robots.txt and /sitemap.xml load
  2. Paste https://getsnacked.app/ into WhatsApp: the preview shows the new product image
  3. Google Search Console: add the property, submit the sitemap
  4. https://search.google.com/test/rich-results shows the FastFoodRestaurant item
- **Rollback:** on GitHub, open the merged PR → **Revert** → merge the revert PR.

## Survey backend (needed now)

The survey requires the Netlify build with functions. Steps are in the project hand-off notes (`npx netlify deploy --build --prod` from the original source folder, set `STAFF_PIN` and `ADMIN_KEY` in Netlify, then point `getsnacked.app` DNS to Netlify and remove the GitHub Pages custom domain). Never put PINs or keys in this public repository.

## Future platform

Environment variables, migration and rollback procedures will be added here when the platform is chosen (see `SNAKD_ARCHITECTURE.md`). Expected secrets, all set in the host's dashboard and never committed: database URL/keys, payment gateway secret + webhook secret, SMS provider key, GTM ID, POS API credentials.
