const RESET_PASSWORD_PROPERTY = "RESET_PASSWORD";
const RESET_NONCE_PROPERTY = "LAST_RESET_NONCE";
const CHECKIN_PIN_PROPERTY = "CHECKIN_PIN";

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
const invites = () => sheet("Invitations", ["Date", "ID", "Nom", "Civilité", "Table", "Entrée le"]);
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
function rows(sh) { return sh.getDataRange().getValues().slice(1); }
function clearData(sh) {
  const lastRow = sh.getLastRow();
  if (lastRow > 1) sh.getRange(2, 1, lastRow - 1, Math.max(1, sh.getLastColumn())).clearContent();
}
function saveCheckinStatus(nonce, result) {
  if (nonce) CacheService.getScriptCache().put("checkin_" + nonce, JSON.stringify(result), 600);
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

  if (d.type === "checkin") {
    const nonce = String(d.nonce || "");
    const expected = PropertiesService.getScriptProperties().getProperty(CHECKIN_PIN_PROPERTY);
    if (!nonce || !d.id) return json({ error: "missing_data" });
    if (!expected) {
      saveCheckinStatus(nonce, { status: "not_configured" });
      return json({ error: "checkin_pin_not_configured" });
    }
    const cache = CacheService.getScriptCache();
    const attemptKey = "checkin_attempts_" + String(d.id);
    const lockKey = "checkin_locked_" + String(d.id);
    if (cache.get(lockKey) === "1") {
      saveCheckinStatus(nonce, { status: "rate_limited" });
      return json({ error: "checkin_rate_limited" });
    }
    if (String(d.pin || "") !== String(expected)) {
      const attempts = Number(cache.get(attemptKey) || 0) + 1;
      if (attempts >= 5) {
        cache.put(lockKey, "1", 900);
        cache.remove(attemptKey);
      } else {
        cache.put(attemptKey, String(attempts), 900);
      }
      saveCheckinStatus(nonce, { status: "denied" });
      return json({ error: "checkin_denied" });
    }
    cache.remove(attemptKey);
    cache.remove(lockKey);

    const lock = LockService.getScriptLock();
    let result;
    try {
      lock.waitLock(10000);
      const sh = invites();
      const all = sh.getDataRange().getValues();
      const rowIndex = all.findIndex((r, n) => n > 0 && String(r[1]) === String(d.id));
      if (rowIndex < 0) {
        result = { status: "not_found" };
      } else if (all[rowIndex][5]) {
        result = { status: "already_used", at: new Date(all[rowIndex][5]).toISOString() };
      } else {
        const at = new Date();
        sh.getRange(rowIndex + 1, 6).setValue(at);
        result = { status: "checked_in", at: at.toISOString() };
      }
    } catch (err) {
      result = { status: "error" };
    } finally {
      if (lock.hasLock()) lock.releaseLock();
    }
    saveCheckinStatus(nonce, result);
    return json(result);
  }

  if (d.type === "updateInvite" || d.type === "deleteInvite") {
    const id = String(d.id || "");
    if (!id) return json({ error: "missing_id" });
    const lock = LockService.getScriptLock();
    let result;
    try {
      lock.waitLock(10000);
      const sh = invites();
      const all = sh.getDataRange().getValues();
      const rowIndex = all.findIndex((r, n) => n > 0 && String(r[1]) === id);
      if (rowIndex < 0) {
        result = { error: "not_found" };
      } else if (d.type === "deleteInvite") {
        sh.deleteRow(rowIndex + 1);
        result = { ok: true, id };
      } else {
        const nom = String(d.nom || "").trim();
        const civilite = String(d.civilite || "").trim();
        const table = String(d.table || "").trim();
        if (!nom || !table || !["Madame", "Monsieur", "Couple"].includes(civilite)) {
          result = { error: "invalid_data" };
        } else {
          sh.getRange(rowIndex + 1, 3, 1, 3).setValues([[nom, civilite, table]]);
          result = { ok: true, id };
        }
      }
    } catch (err) {
      result = { error: "operation_failed" };
    } finally {
      if (lock.hasLock()) lock.releaseLock();
    }
    return json(result);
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
  if (p.action === "checkinStatus") {
    const raw = CacheService.getScriptCache().get("checkin_" + String(p.nonce || ""));
    return json(raw ? { ready: true, ...JSON.parse(raw) } : { ready: false });
  }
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
      boissons: last ? (last[4] || "") : "",
      checkedIn: !!invite[5],
      checkedInAt: invite[5] ? new Date(invite[5]).toISOString() : ""
    });
  }
  if (p.action === "resetStatus") {
    const done = !!p.nonce && PropertiesService.getScriptProperties().getProperty(RESET_NONCE_PROPERTY) === p.nonce;
    return json({ ok: done });
  }
  return json({
    rsvp: rows(confirmations()).map(r => ({ date: r[0], nom: r[1], telephone: r[2], table: r[3], boissons: r[4], inviteId: r[5] || "" })),
    invites: rows(invites()).map(r => ({ date: r[0], id: r[1], nom: r[2], civilite: r[3], table: r[4] || "", checkedIn: !!r[5], checkedInAt: r[5] ? new Date(r[5]).toISOString() : "" }))
  });
}
