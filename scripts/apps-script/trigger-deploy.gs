/**
 * Google Apps Script: rebuild the website when the sheet changes.
 *
 * Paste this into the spreadsheet's Extensions → Apps Script editor.
 * Setup steps are in the project README ("Instant updates from the sheet").
 */

const GITHUB_REPO = "marcespinoza/patentesperdidasfsa";
const WORKFLOW_FILE = "deploy.yml";
const BRANCH = "main";
// Wait this long after the first change, so a burst of edits makes one deploy.
const DELAY_MS = 60 * 1000;

/** Run once from the editor: installs the "on change" trigger for this sheet. */
function setup() {
  removeTriggers_("onSheetChange");
  ScriptApp.newTrigger("onSheetChange")
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onChange()
    .create();
}

/** Called by the trigger on any edit, insert or delete in the sheet. */
function onSheetChange() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const pending = ScriptApp.getProjectTriggers().some(
      (t) => t.getHandlerFunction() === "triggerDeploy",
    );
    if (!pending) {
      ScriptApp.newTrigger("triggerDeploy").timeBased().after(DELAY_MS).create();
    }
  } finally {
    lock.releaseLock();
  }
}

/** Starts the GitHub Actions deploy. Can also be run by hand to test. */
function triggerDeploy() {
  removeTriggers_("triggerDeploy");

  const token =
    PropertiesService.getScriptProperties().getProperty("GITHUB_TOKEN");
  if (!token) {
    throw new Error(
      "Missing GITHUB_TOKEN. Add it in Project Settings → Script properties.",
    );
  }

  const res = UrlFetchApp.fetch(
    `https://api.github.com/repos/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
    {
      method: "post",
      contentType: "application/json",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      payload: JSON.stringify({ ref: BRANCH }),
      muteHttpExceptions: true,
    },
  );

  if (res.getResponseCode() !== 204) {
    throw new Error(
      `GitHub returned ${res.getResponseCode()}: ${res.getContentText()}`,
    );
  }
}

function removeTriggers_(handler) {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === handler)
    .forEach((t) => ScriptApp.deleteTrigger(t));
}
