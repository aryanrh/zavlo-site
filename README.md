# zavlo.aryanrh.in

The website of Zavlo: front page, privacy policy, terms and disclaimer. Plain HTML and CSS, with no scripts, cookies or trackers.

## Put it online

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

   On Cloudflare, set it to **DNS only** (grey cloud), or GitHub can't make the certificate.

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

## Change something later

- `privacy.html`, `terms.html` and `disclaimer.html` are made from the texts in the app, so both always say the same. Change `play/*.md` in the app's folder, then run there: `python play/site.py ../zavlo-site`
- `index.html` is written by hand. When the app is live, turn the "Coming to Google Play" badge into the link that is waiting in a comment above it. When 500 lifetime plans are sold, take out the ₹999.

The fonts Inter and JetBrains Mono are under the SIL Open Font License, included in `fonts/`.
