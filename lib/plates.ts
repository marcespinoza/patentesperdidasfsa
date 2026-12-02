import "server-only";
import { JWT } from "google-auth-library";
import * as XLSX from "xlsx";

export type Plate = {
  plate: string;
  location: string;
};

const PLATE_HEADER = /patente|placa|plate|licen|matr[ií]cula|n[uú]mero/i;
const LOCATION_HEADER = /ubicaci[oó]n|location|lugar|direcci[oó]n|comuna|sector/i;

/**
 * Fetches the spreadsheet from Google Drive and returns its rows.
 * Runs at build time (static export), so errors fail the build and the
 * previously deployed site stays online.
 *
 * Works with either a native Google Sheet or an .xlsx file uploaded to Drive.
 * The file stays private: it only needs to be shared with the service account.
 */
export async function getPlates(): Promise<Plate[]> {
  return loadPlates();
}

async function loadPlates(): Promise<Plate[]> {
  const fileId = process.env.GOOGLE_DRIVE_FILE_ID;
  if (!fileId) {
    throw new Error("Missing GOOGLE_DRIVE_FILE_ID environment variable.");
  }

  const buffer = await downloadSpreadsheet(fileId);
  const workbook = XLSX.read(buffer, { type: "array" });

  const sheetName = process.env.GOOGLE_SHEET_NAME || workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found in the file.`);
  }

  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    blankrows: false,
    defval: "",
  });

  return parseRows(rows);
}

const DRIVE_API = "https://www.googleapis.com/drive/v3/files";
const GOOGLE_SHEET_MIME = "application/vnd.google-apps.spreadsheet";
const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

async function getAccessToken(): Promise<string> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  // Env vars usually store the key with literal "\n" sequences.
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!email || !key) {
    throw new Error(
      "Missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_PRIVATE_KEY environment variable.",
    );
  }

  const client = new JWT({
    email,
    key,
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  const { token } = await client.getAccessToken();
  if (!token) throw new Error("Could not obtain a Google access token.");
  return token;
}

/** Downloads a private Drive file (Google Sheet or .xlsx) as xlsx bytes. */
async function downloadSpreadsheet(fileId: string): Promise<ArrayBuffer> {
  const token = await getAccessToken();
  const headers = { Authorization: `Bearer ${token}` };
  const base = `${DRIVE_API}/${encodeURIComponent(fileId)}`;

  const metaRes = await fetch(
    `${base}?fields=mimeType&supportsAllDrives=true`,
    { headers },
  );
  if (!metaRes.ok) {
    const detail = await metaRes
      .json()
      .then((b: { error?: { message?: string } }) => b.error?.message?.replace(/\.+$/, ""))
      .catch(() => undefined);
    throw new Error(
      `Drive returned ${metaRes.status} for the file${detail ? `: ${detail}` : ""}. Make sure the Drive API is enabled and the file is shared with ${process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL}.`,
    );
  }
  const { mimeType } = (await metaRes.json()) as { mimeType: string };

  const url =
    mimeType === GOOGLE_SHEET_MIME
      ? `${base}/export?mimeType=${encodeURIComponent(XLSX_MIME)}`
      : `${base}?alt=media&supportsAllDrives=true`;

  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Drive download failed with status ${res.status}.`);
  }
  return res.arrayBuffer();
}

function parseRows(rows: unknown[][]): Plate[] {
  if (rows.length === 0) return [];

  const header = rows[0].map((cell) => String(cell).trim());
  let plateCol = header.findIndex((h) => PLATE_HEADER.test(h));
  let locationCol = header.findIndex((h) => LOCATION_HEADER.test(h));
  const hasHeader = plateCol !== -1 || locationCol !== -1;

  if (plateCol === -1) plateCol = locationCol === 0 ? 1 : 0;
  if (locationCol === -1) locationCol = plateCol === 0 ? 1 : 0;

  return rows
    .slice(hasHeader ? 1 : 0)
    .map((row) => ({
      plate: String(row[plateCol] ?? "").trim().toUpperCase(),
      location: String(row[locationCol] ?? "").trim(),
    }))
    .filter((p) => p.plate || p.location);
}
