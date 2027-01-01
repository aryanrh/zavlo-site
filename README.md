# zavlo.aryanrh.in

The website of Zavlo: front page, privacy policy, terms and disclaimer. Plain HTML, CSS and two small scripts: `site.js` for the front page's animations, and `look.js`, which makes every page wear the finish picked on the front page. The pick is kept in the visitor's own browser. No cookies, no trackers, no libraries, nothing loaded from anywhere else. Each page's Content-Security-Policy allows its own scripts only.

## Put it online

These are first-time setup steps. This checkout already has a Git repository and an `origin` remote. Skip steps 1 and 2 here.

1. On github.com, make a new **public** repository named `zavlo-site`, without a README.
2. In PowerShell, in this folder (put your GitHub user name in the `git remote` line):

   ```powershell
   git init -b main
   git add .
   git commit -m "Zavlo website"
   git remote add origin https://github.com/YOUR-USER-NAME/zavlo-site.git
   git push -u origin main
   ```

3. Where the DNS of `aryanrh.in` is kept, add one record:

   | Type | Name | Value |
   |---|---|---|
   | CNAME | `zavlo` | `YOUR-USER-NAME.github.io` |

   On Cloudflare, set it to **DNS only** (grey cloud) until GitHub has made the certificate. Since 29 December 2026 it is **Proxied** (orange cloud), so visitors reach Cloudflare, which fetches the pages from GitHub. The privacy policy and the front page name both.

   Cloudflare can add its Web Analytics script to proxied pages by itself (Analytics & Logs, Web Analytics, `aryanrh.in`, automatic setup). The pages' policy keeps it from running, and the site promises no trackers, so leave it off for this name.

4. In the repository: Settings, Pages. Source **Deploy from a branch**, branch **main**, folder **/ (root)**, Save. The custom domain `zavlo.aryanrh.in` fills itself in from the file `CNAME`.
5. When the check turns green (minutes, at times a few hours), tick **Enforce HTTPS**.

Open https://zavlo.aryanrh.in/privacy.html to see that it works. The app links to these pages, so do this before the app goes live.

## Addresses to give Google

| Where | Address |
|---|---|
| Google Auth Platform, Branding: home page | https://zavlo.aryanrh.in/ |
| Privacy policy (also in Play Console) | https://zavlo.aryanrh.in/privacy.html |
| Terms of service | https://zavlo.aryanrh.in/terms.html |
| Authorised domain | `aryanrh.in` |

Google may ask you to prove that you own `aryanrh.in` in Search Console, with the same Google account.

## On launch day

1. In `index.html`, third line, change `data-store="soon"` to `data-store="live"`. Every button turns into the official Google Play badge and opens Zavlo's store page. Leave the badge picture as it is: Google allows no changes to it.
2. Commit and push.

When 500 lifetime plans are sold, end the launch offer in Play Console. Update the lifetime price to ₹1,499 in both the visible price section and the JSON-LD offer in `index.html`. Remove the launch description and the comparison with two years of payments.

## Tell people something inside the app

The app reads `app.json` when it is opened, at most every half hour, and only if "Updates and messages" is on in its settings. It sends nothing about the person. Edit the file, check it with `python -m json.tool app.json`, commit and push. A file with a mistake in it is ignored by the app, so nobody sees anything broken.

**A new version is out**

```json
"update": {"version": 11100, "name": "1.11.0", "needed": 0, "what": "Dividends, and a calmer bills page."}
```

`version` is the `versionCode` of the new app. People with an older one see a card with an Update button. If a version has a serious fault, put the lowest good `versionCode` in `needed`: anyone below it is asked more firmly. Change this only once Google shows the new version to everyone.

**A message**

```json
"messages": [{
  "id": "diwali-2027",
  "title": "Shubh Deepavali",
  "text": "Your year in Zavlo is ready to look back on.",
  "button": "Read more",
  "link": "https://zavlo.aryanrh.in/",
  "from": "2027-10-27",
  "until": "2027-11-02"
}]
```

Each `id` is shown once per phone, so give every message a new one. `button` and `link` can be left out. Links work only to `https://zavlo.aryanrh.in/...` or the exact Play listing `https://play.google.com/store/apps/details?id=com.zavlo.app`.

**The government's savings rates, every quarter**

This example shows two entries from the app's existing table. For a new quarter, use the published order and its effective dates. Include each rate the order renews, even when its value stays the same. A rate with an end date expires unless it is renewed. Give each Post Office deposit term its own entry.

```json
"rates": [{"from": "2026-10-01", "until": "2026-12-31", "source": "Finance Ministry order, 30 Sep 2026", "percent": {"PPF": 7.1, "SSY": 8.2}}]
```

The available names are `PPF`, `SSY`, `NSC`, `KVP`, `SCSS`, `MIS`, `PO_TD` (five years), `PO_TD_12`, `PO_TD_24`, `PO_TD_36`, `PO_RD`, `EPF`, `VPF` (separate from `EPF` when changed in `app.json`), `FRSB` and `EC54`.

## Change something else

- `privacy.html`, `terms.html` and `disclaimer.html` are made from the texts in the app, so both always say the same. Change `play/*.md` in the app's folder, then run there: `python play/site.py ../zavlo-site`
- `index.html` is written by hand. Its look is in `home.css` (this page only) and `style.css` (all pages), its movement in `site.js`. Phones set to reduce motion, and browsers without scripts, get the whole page standing still.
- To look at it on this computer: `python -m http.server 8765` in this folder, then open http://localhost:8765

The fonts Inter and JetBrains Mono are under the SIL Open Font License, included in `fonts/`. Google Play and the Google Play logo are trademarks of Google LLC.
