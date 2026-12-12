/**
 * Sends a borrow or return event asynchronously to the configured Google Apps Script Web App.
 * Runs in the background so user API responses are not delayed if Google APIs are slow.
 *
 * @param {'borrow' | 'return'} action
 * @param {object} record
 */
function syncToGoogleSheet(action, record) {
  const url = process.env.GOOGLE_APPS_SCRIPT_URL || '';
  const secretToken = process.env.GOOGLE_APPS_SCRIPT_SECRET || '';
  if (!url) {
    return;
  }

  const payload = {
    secret_token: secretToken,
    action,
    record
  };

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    redirect: 'follow',
    signal: AbortSignal.timeout(15000)
  })
    .then(async (res) => {
      const text = await res.text();
      if (!res.ok) {
        console.error(`[GoogleSheetSync] HTTP ${res.status} (${action} #${record?.id}):`, text.slice(0, 200));
        return;
      }
      try {
        const data = JSON.parse(text);
        if (!data.success) {
          console.error(`[GoogleSheetSync] Script error (${action} #${record?.id}):`, data.message);
        } else {
          console.log(`[GoogleSheetSync] Synced ${action} record #${record?.id} to Google Sheets.`);
        }
      } catch {
        console.warn(`[GoogleSheetSync] Non-JSON response (${action} #${record?.id}):`, text.slice(0, 200));
      }
    })
    .catch((err) => {
      console.error(`[GoogleSheetSync] Request failed (${action} #${record?.id}):`, err.message);
    });
}

module.exports = {
  syncToGoogleSheet
};
