# Patentes perdidas

Lists license plates and names from a spreadsheet stored in Google Drive.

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

When deploying (e.g. Vercel), add the same variables in the project's environment settings.

## Spreadsheet format

The first row may contain headers. Columns are detected by name
(`Patente`/`Placa`/`Plate`/`Número` and `Nombre`/`Name`/`Dueño`/`Propietario`), in any order.
Without recognizable headers, column A is the plate and column B is the name.

Data is cached for a few minutes (`lib/plates.ts` → `cacheLife("minutes")`), so edits
to the sheet appear shortly after.
