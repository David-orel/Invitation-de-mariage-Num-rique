const RESET_PASSWORD_PROPERTY = "RESET_PASSWORD";
const RESET_NONCE_PROPERTY = "LAST_RESET_NONCE";

function sheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Le script doit être lié à la feuille Google.");
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
  }
  headers.forEach((header, i) => {
    if (!sh.getRange(1, i + 1).getValue()) sh.getRange(1, i + 1).setValue(header);
  });
  return sh;
}
const confirmations = () => sheet("Confirmations", ["Date", "Nom", "Téléphone", "Table", "Boissons", "ID invitation"]);
const livreOr = () => sheet("Livre d'or", ["Date", "Nom", "Message"]);
const invites = () => sheet("Invitations", ["Date", "ID", "Nom", "Civilité", "Table"]);
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
function rows(sh) { return sh.getDataRange().getValues().slice(1); }
function clearData(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow > 1) sh.getRange(2, 1, lastRow - 1, Math.max(1, sh.getLastColumn())).clearContent();
}
function doPost(e) {
  const d = JSON.parse((e.postData && e.postData.contents) || "{}");

  if (d.type === "reset") {
    const props = PropertiesService.getScriptProperties();
    const expected = props.getProperty(RESET_PASSWORD_PROPERTY);
    if (!expected) return json({ error: "reset_password_not_configured" });
    const cache = CacheService.getScriptCache();
    if (cache.get("reset_locked") === "1") return json({ error: "reset_locked" });
    if (!d.password || d.password !== expected) {
      const attempts = Number(cache.get("reset_attempts") || 0) + 1;
      if (attempts >= 5) {
        cache.put("reset_locked", "1", 900);
        cache.remove("reset_attempts");
      } else {
        cache.put("reset_attempts", String(attempts), 900);
      }
      return json({ error: "reset_denied" });
    }
    cache.remove("reset_attempts");
    clearData(confirmations());
    clearData(invites());
    clearData(livreOr());
    props.setProperty(RESET_NONCE_PROPERTY, String(d.nonce || ""));
    return json({ ok: true });
  }

  if (d.type === "invite") {
    invites().appendRow([d.date, d.id, d.nom, d.civilite, d.table || ""]);
    return json({ ok: true });
  }
  if (d.type === "message") {
    livreOr().appendRow([d.date, d.nom, d.message]);
  } else {
    confirmations().appendRow([d.date, d.nom, d.telephone, d.table, d.boissons, d.inviteId || ""]);
  }
  return ContentService.createTextOutput("ok");
}
function doGet(e) {
  const p = e.parameter || {};
  if (p.action === "messages") {
    return json(rows(livreOr()).map(r => ({ date: r[0], nom: r[1], message: r[2] })));
  }
  if (p.action === "invite" || p.action === "ticket") {
    const invite = rows(invites()).find(r => String(r[1]) === String(p.id));
    if (!invite) return json({ error: "not_found" });
    const matched = rows(confirmations())
      .filter(r => String(r[5] || "") === String(p.id))
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime());
    const last = matched[matched.length - 1];
    return json({
      id: invite[1], nom: invite[2], civilite: invite[3], table: invite[4] || "",
      boissons: last ? (last[4] || "") : ""
    });
  }
  if (p.action === "resetStatus") {
    const done = !!p.nonce && PropertiesService.getScriptProperties().getProperty(RESET_NONCE_PROPERTY) === p.nonce;
    return json({ ok: done });
  }
  return json({
    rsvp: rows(confirmations()).map(r => ({ date: r[0], nom: r[1], telephone: r[2], table: r[3], boissons: r[4], inviteId: r[5] || "" })),
    invites: rows(invites()).map(r => ({ date: r[0], id: r[1], nom: r[2], civilite: r[3], table: r[4] || "" }))
  });
}
