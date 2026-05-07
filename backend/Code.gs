// ============================================================
// CHRONICLE - Google Apps Script Backend
// Deploy as: Web App (Anyone can access, Execute as: Me)
// ============================================================

// ---- SHEET CONFIG ----
const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID'; // Thay bằng Sheet ID của bạn
const SHEETS = {
  TIMELINE: 'Timeline',
  GYM: 'GymLogs',
  WEIGHT: 'Weights',
};

// ---- CORS HEADERS ----
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// ---- ENTRY POINTS ----
function doGet(e) {
  try {
    const action = e.parameter.action;
    let result;

    switch (action) {
      case 'getTimeline': result = getTimeline(); break;
      case 'getGymLogs': result = getGymLogs(); break;
      case 'getWeights': result = getWeights(); break;
      default: result = { error: 'Unknown action: ' + action };
    }

    return respond(result);
  } catch (err) {
    return respond({ error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    let result;

    switch (action) {
      // Timeline
      case 'addTimeline':    result = addTimeline(body.item); break;
      case 'updateTimeline': result = updateTimeline(body.item); break;
      case 'deleteTimeline': result = deleteById(SHEETS.TIMELINE, body.id); break;

      // Gym
      case 'addGymLog':    result = addGymLog(body.log); break;
      case 'updateGymLog': result = updateGymLog(body.log); break;
      case 'deleteGymLog': result = deleteById(SHEETS.GYM, body.id); break;

      // Weight
      case 'addWeight':    result = addWeight(body.entry); break;
      case 'deleteWeight': result = deleteById(SHEETS.WEIGHT, body.id); break;

      default: result = { error: 'Unknown action: ' + action };
    }

    return respond(result);
  } catch (err) {
    return respond({ error: err.message });
  }
}

// ---- RESPOND ----
function respond(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- SHEET HELPER ----
function getSheet(name) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(name);

  if (!sheet) {
    sheet = ss.insertSheet(name);
    initSheet(sheet, name);
  }

  return sheet;
}

function initSheet(sheet, name) {
  const headers = {
    [SHEETS.TIMELINE]: ['id', 'title', 'type', 'content', 'imageUrl', 'date', 'createdAt'],
    [SHEETS.GYM]:      ['id', 'type', 'checkinTime', 'checkoutTime', 'duration', 'date', 'createdAt'],
    [SHEETS.WEIGHT]:   ['id', 'weight', 'note', 'date', 'createdAt'],
  };

  if (headers[name]) {
    sheet.appendRow(headers[name]);
    sheet.getRange(1, 1, 1, headers[name].length).setFontWeight('bold');
  }
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

function findRowById(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) return i + 1; // 1-indexed
  }
  return -1;
}

function deleteById(sheetName, id) {
  const sheet = getSheet(sheetName);
  const row = findRowById(sheet, id);
  if (row === -1) return { error: 'Record not found' };
  sheet.deleteRow(row);
  return { success: true };
}

// ---- TIMELINE CRUD ----
function getTimeline() {
  const sheet = getSheet(SHEETS.TIMELINE);
  return { data: sheetToObjects(sheet) };
}

function addTimeline(item) {
  const sheet = getSheet(SHEETS.TIMELINE);
  const now = new Date().toISOString();
  sheet.appendRow([
    item.id, item.title, item.type, item.content,
    item.imageUrl, item.date, now
  ]);
  return { success: true, id: item.id };
}

function updateTimeline(item) {
  const sheet = getSheet(SHEETS.TIMELINE);
  const row = findRowById(sheet, item.id);
  if (row === -1) return { error: 'Not found' };

  sheet.getRange(row, 1, 1, 7).setValues([[
    item.id, item.title, item.type, item.content,
    item.imageUrl, item.date,
    sheet.getRange(row, 7).getValue() // preserve createdAt
  ]]);
  return { success: true };
}

// ---- GYM CRUD ----
function getGymLogs() {
  const sheet = getSheet(SHEETS.GYM);
  return { data: sheetToObjects(sheet) };
}

function addGymLog(log) {
  const sheet = getSheet(SHEETS.GYM);
  const now = new Date().toISOString();
  sheet.appendRow([
    log.id, log.type, log.checkinTime, log.checkoutTime,
    log.duration, log.date, now
  ]);
  return { success: true };
}

function updateGymLog(log) {
  const sheet = getSheet(SHEETS.GYM);
  const row = findRowById(sheet, log.id);
  if (row === -1) return { error: 'Not found' };
  sheet.getRange(row, 1, 1, 6).setValues([[
    log.id, log.type, log.checkinTime, log.checkoutTime,
    log.duration, log.date
  ]]);
  return { success: true };
}

// ---- WEIGHT CRUD ----
function getWeights() {
  const sheet = getSheet(SHEETS.WEIGHT);
  const data = sheetToObjects(sheet).map(e => ({
    ...e,
    weight: parseFloat(e.weight) || 0,
  }));
  return { data };
}

function addWeight(entry) {
  const sheet = getSheet(SHEETS.WEIGHT);
  const now = new Date().toISOString();
  sheet.appendRow([
    entry.id, entry.weight, entry.note, entry.date, now
  ]);
  return { success: true };
}
