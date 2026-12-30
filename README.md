# Irene Martin: irenemart.in

Founder page and free business lessons for Irene Martin. Static site, no build step, no outside requests (fonts and drawings are in the repo).

## Structure

```
index.html            First page
learn/                Lesson index and one folder per lesson
free/                 Everything free, in one list
assets/book.css       Look of every page above (old illustrated book: cream and plum)
assets/book.js        Screenshot preview only
assets/plates/        Original engraved drawings, made for this site
assets/styles.css     Older look, still used by resume/
_headers              Cloudflare Pages security headers
```

## Run locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy — GitHub → Cloudflare Pages

1. Create an empty GitHub repo (e.g. `irenemartin1/portfolio`), then:
   ```bash
   git remote add origin git@github.com:irenemartin1/portfolio.git
   git push -u origin main
   ```
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → select the repo.
3. Build settings: Framework preset **None**, build command **(empty)**, output directory **`/`**.
4. Deploy. Add the custom domain under the Pages project → Custom domains. If the domain's DNS is already on Cloudflare this adds a record only — nameservers are not changed.

The canonical URL and social image URLs in `index.html` point to `https://irenemart.in/`. If the site lives elsewhere, update the `canonical`, `og:url`, `og:image` and `twitter:image` tags.

## Content rules this site follows

- Real case studies are separated from illustrative diagrams and the hypothetical troubleshooting scenario, and each is labeled.
- Project status is stated honestly (live vs. in progress / planned).
- No metrics, certifications, testimonials or enterprise-infrastructure claims that aren't backed by actual work.
- No client data, credentials, internal URLs or screenshots.
