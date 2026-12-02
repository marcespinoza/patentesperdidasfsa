# Patentes perdidas

Lists license plates and their locations from a spreadsheet stored in Google Drive.

## Setup

The sheet stays private. The app reads it through a Google Cloud **service account**
(a bot account) that you share the sheet with.

1. **Create the service account** (one time):
   1. Go to <https://console.cloud.google.com/>, create or pick a project.
   2. **APIs & Services → Library →** enable **Google Drive API**.
   3. **IAM & Admin → Service Accounts → Create service account** (no roles needed).
   4. Open it → **Keys → Add key → Create new key → JSON**. A `.json` file downloads.
      Keep it secret and never commit it.
2. **Share the sheet** with the service account's email (`client_email` in the JSON,
   like `name@project.iam.gserviceaccount.com`) as **Viewer**. Leave general access as
   "Restricted".
3. Copy the file ID from its URL: `https://docs.google.com/spreadsheets/d/<ID>/edit`.
4. Create `.env.local` (see `.env.example`):

   ```
   GOOGLE_DRIVE_FILE_ID=<ID>
   GOOGLE_SERVICE_ACCOUNT_EMAIL=<client_email from the JSON>
   GOOGLE_PRIVATE_KEY="<private_key from the JSON, including the \n sequences>"
   # GOOGLE_SHEET_NAME=Hoja1   # optional, defaults to the first tab
   ```

5. Run `npm install` and `npm run dev` (requires Node 20+).

## Spreadsheet format

The first row may contain headers. Columns are detected by name
(`Patente`/`Placa`/`Plate`/`Número` and `Ubicación`/`Location`/`Lugar`/`Dirección`/`Comuna`), in any order.
Without recognizable headers, column A is the plate and column B is the location.

## Deploying (GitHub Pages)

The site is a static export: the sheet is read during `npm run build` and the
plates are baked into the HTML. `.github/workflows/deploy.yml` rebuilds and deploys:

- on every push to `main`,
- every 30 minutes (edit the `cron` line to change it),
- on demand from **Actions → Deploy to GitHub Pages → Run workflow**.

If the sheet can't be read, the build fails and the previous version stays online.

One-time setup in the GitHub repo:

1. **Settings → Secrets and variables → Actions → New repository secret**, add
   `GOOGLE_DRIVE_FILE_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`
   (same values as `.env.local`, without the surrounding quotes).
2. **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Pages → Custom domain**: enter your domain, then add the DNS records
   GitHub shows. Enable **Enforce HTTPS** once the certificate is issued.
