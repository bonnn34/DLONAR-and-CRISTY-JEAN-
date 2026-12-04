/**
 * Wedding invitation backend — ONE Apps Script for everything:
 * guests & RSVPs, join requests, messages, entourage, principal sponsors, proposal responses & roles,
 * wedding details, editable site content (with history), gallery photos and guest photos.
 *
 * SETUP (once):
 * 1. Open the Google Sheet that should hold your data (use your existing wedding sheet to keep its data —
 *    tab names below match the old scripts) → Extensions → Apps Script.
 * 2. Create a file (e.g. "Backend.gs"), paste this whole file, Save.
 * 3. Choose the function `setup` in the toolbar → Run → approve the permissions.
 *    It creates every missing tab, a "Wedding Photos" Drive folder, and an admin secret.
 * 4. Deploy → New deployment → type "Web app" → Execute as: Me, Who has access: Anyone → Deploy.
 * 5. Back in the editor, choose `showWebsiteConfig` → Run.
 *    Copy the APPS_SCRIPT_URL and APPS_SCRIPT_SECRET lines from the Execution log
 *    into .env.local (or Vercel → Settings → Environment Variables).
 *    Restart the local website, or redeploy it on Vercel.
 *
 * After editing this file later: Deploy → Manage deployments → ✎ edit → Version: New version → Deploy
 * (the URL stays the same).
 *
 * Every request must include the admin secret, so only your website's server can read or write.
 * Tabs are created automatically the first time they're needed — you can also add your own columns
 * to the right of the ones listed here.
 */

/* ───────── sheet layout ───────── */

const SHEETS = {
  guests: {
    name: 'Guests',
    headers: ['ID', 'Name', 'Role', 'Email', 'Contact', 'Message', 'AllowedGuests', 'Companions', 'TableNumber',
      'IsVip', 'Status', 'AddedBy', 'CreatedAt', 'UpdatedAt'],
  },
  guestRequests: { name: 'WishGuest', headers: ['Name', 'Email', 'Phone', 'RSVP', 'Guest', 'Message', 'SubmittedAt'] },
  messages: { name: 'Messages', headers: ['Timestamp', 'Name', 'Message'] },
  entourage: { name: 'Entourage', headers: ['Name', 'RoleCategory', 'RoleTitle', 'Email'] },
  sponsors: { name: 'PrincipalSponsors', headers: ['MalePrincipalSponsor', 'FemalePrincipalSponsor'] },
  proposals: { name: 'ProposalResponses', headers: ['Id', 'Role', 'Name', 'Status', 'SubmittedAt', 'Category'] },
  proposalRoles: {
    name: 'ProposalRoles',
    headers: ['Id', 'Title', 'Category', 'Type', 'RoleCategory', 'Description', 'Hidden', 'UpdatedAt'],
  },
  weddingDetails: {
    name: 'WeddingDetails',
    headers: ['Bride Full Name', 'Bride Nickname', 'Groom Full Name', 'Groom Nickname', 'Wedding Date', 'Wedding Venue',
      'Wedding Tagline', 'Theme', 'Hashtag', 'Ceremony Venue', 'Ceremony Address', 'Ceremony Time',
      'Ceremony Google Maps URL', 'Reception Venue', 'Reception Address', 'Reception Time', 'Reception Google Maps URL',
      'About the Bride', 'About the Groom', 'Shared Love Story', 'Dress Code Theme', 'Dress Code Note', 'RSVP Deadline',
      'Bride Phone', 'Groom Phone', 'Contact Email'],
  },
  content: { name: 'Content', headers: null },            // chunked JSON in column A
  history: { name: 'ContentHistory', headers: ['Saved At', 'Content JSON (first 40000 chars)'] },
};

// Older setups used different tab names for messages — the first one found is used.
const MESSAGE_SHEET_ALIASES = ['Messages', 'Form Responses 1', 'Form responses 1'];

const CHUNK = 40000;        // a cell holds max 50,000 characters
const HISTORY_KEEP = 30;    // previous content versions kept for recovery

/* ───────── setup ───────── */

function setup() {
  Object.keys(SHEETS).forEach(function (key) { sheet_(key); });

  const props = PropertiesService.getScriptProperties();
  photoFolder_();
  galleryFolder_();
  guestFolder_();
  if (!props.getProperty('ADMIN_SECRET')) {
    props.setProperty('ADMIN_SECRET', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  }
  Logger.log('ADMIN SECRET (put this in APPS_SCRIPT_SECRET): ' + props.getProperty('ADMIN_SECRET'));
  Logger.log('Photo folder: https://drive.google.com/drive/folders/' + props.getProperty('PHOTO_FOLDER_ID'));
  Logger.log('All tabs are ready: ' + Object.keys(SHEETS).map(function (k) { return SHEETS[k].name; }).join(', '));
}

/** Prints the secret again if you lose it. */
function showSecret() {
  Logger.log('ADMIN SECRET: ' + PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET'));
}

/** Run from the editor after deployment to print the website's environment settings. */
function showWebsiteConfig() {
  const secret = PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET');
  if (!secret) {
    throw new Error('Run setup() first to generate the admin secret.');
  }
  const url = ScriptApp.getService().getUrl();
  if (!url || !url.endsWith('/exec')) {
    throw new Error('Deploy this script as a Web app first, then run showWebsiteConfig() from the editor.');
  }
  Logger.log('APPS_SCRIPT_URL=' + url + '\nAPPS_SCRIPT_SECRET=' + secret);
}

/** Makes a new secret (then update APPS_SCRIPT_SECRET on the website). */
function rotateSecret() {
  PropertiesService.getScriptProperties().deleteProperty('ADMIN_SECRET');
  setup();
}

/** The tab for a resource, created with its header row if it doesn't exist yet. */
function sheet_(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const def = SHEETS[key];
  if (key === 'messages') {
    for (let i = 0; i < MESSAGE_SHEET_ALIASES.length; i++) {
      const found = ss.getSheetByName(MESSAGE_SHEET_ALIASES[i]);
      if (found) return found;
    }
  }
  let sh = ss.getSheetByName(def.name);
  if (!sh) {
    sh = ss.insertSheet(def.name);
    if (def.headers) {
      sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold').setBackground('#f3f3f3');
      sh.setFrozenRows(1);
    }
  } else if (def.headers && sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, def.headers.length).setValues([def.headers]).setFontWeight('bold').setBackground('#f3f3f3');
    sh.setFrozenRows(1);
  }
  return sh;
}

/* ───────── HTTP ───────── */

function doGet() {
  return json_({ ok: true, message: 'Wedding backend is running. Use POST with your admin secret.' });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ error: 'Invalid JSON' }); }
  if (!checkSecret_(d.secret)) return json_({ error: 'Unauthorized' });

  const handler = HANDLERS[d.resource];
  if (!handler) return json_({ error: 'Unknown resource: ' + d.resource });

  if (!d.action) d.action = DEFAULT_ACTION[d.resource];
  const lock = LockService.getScriptLock();
  const writes = READ_ACTIONS.indexOf(d.action) === -1;
  if (writes) lock.waitLock(20000);
  try {
    return json_(handler(d));
  } catch (err) {
    return json_({ error: String(err && err.message ? err.message : err) });
  } finally {
    if (writes) lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function checkSecret_(s) {
  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET');
  return Boolean(real) && typeof s === 'string' && s.length === real.length && s === real;
}

// What a request without an "action" means (matches the old per-feature scripts).
const DEFAULT_ACTION = {
  guests: 'create', guestRequests: 'create', messages: 'create', entourage: 'create', sponsors: 'create',
  proposals: 'proposal', proposalRoles: 'list', weddingDetails: 'get', content: 'get', photos: 'list',
};
const READ_ACTIONS = ['list', 'get', 'history', 'folder', 'guestList', 'guestData'];

const HANDLERS = {
  guests: guests_,
  guestRequests: guestRequests_,
  messages: messages_,
  entourage: entourage_,
  sponsors: sponsors_,
  proposals: proposals_,
  proposalRoles: proposalRoles_,
  weddingDetails: weddingDetails_,
  content: content_,
  photos: photos_,
};

/* ───────── helpers ───────── */

function str_(v) { return v == null ? '' : String(v).trim(); }

/** Text for a cell: blocks formula injection and keeps phone numbers like 0917… as text. */
function cell_(v, max) {
  let s = str_(v);
  if (max) s = s.slice(0, max);
  if (/^[=+\-@]/.test(s) || /^\d[\d\s]*$/.test(s)) return "'" + s;
  return s;
}

function rows_(sh, width) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, width).getValues();
}

function findRow_(sh, col, predicate) {
  const last = sh.getLastRow();
  if (last < 2) return -1;
  const vals = sh.getRange(2, col, last - 1, 1).getValues();
  for (let i = 0; i < vals.length; i++) if (predicate(vals[i][0], i)) return i + 2;
  return -1;
}

function asIso_(v) { return v instanceof Date ? v.toISOString() : str_(v); }

/* ───────── guests (RSVP list) ───────── */

function guests_(d) {
  const sh = sheet_('guests');
  const W = SHEETS.guests.headers.length;
  const action = d.action || 'create';

  if (action === 'list') {
    return rows_(sh, W).filter(function (r) { return r[0]; }).map(function (r) {
      let companions = [];
      try { companions = r[7] ? JSON.parse(r[7]) : []; } catch (err) { companions = []; }
      return {
        id: str_(r[0]), name: str_(r[1]), role: str_(r[2]), email: str_(r[3]), contact: str_(r[4]),
        message: str_(r[5]), allowedGuests: parseInt(r[6], 10) || 1, companions: companions,
        tableNumber: str_(r[8]), isVip: r[9] === true || String(r[9]).toUpperCase() === 'TRUE',
        status: str_(r[10]) || 'pending', addedBy: str_(r[11]), createdAt: asIso_(r[12]), updatedAt: asIso_(r[13]),
      };
    });
  }

  if (action === 'create') {
    if (!str_(d.name)) throw new Error('Name is required');
    const id = Utilities.getUuid();
    const now = new Date().toISOString();
    sh.appendRow([id, cell_(d.name, 120), cell_(d.role || 'Guest', 80), cell_(d.email, 120), cell_(d.contact, 40),
      cell_(d.message, 1000), parseInt(d.allowedGuests, 10) || 1, JSON.stringify(d.companions || []),
      cell_(d.tableNumber, 20), d.isVip === true, str_(d.status) || 'pending', cell_(d.addedBy, 80), now, now]);
    return { status: 'ok', message: 'Guest created successfully', guest: { id: id } };
  }

  const row = findRow_(sh, 1, function (v) { return String(v) === String(d.id); });
  if (row === -1) throw new Error('Guest not found with ID: ' + d.id);

  if (action === 'update') {
    const set = function (col, v) { sh.getRange(row, col).setValue(v); };
    if (d.name !== undefined) set(2, cell_(d.name, 120));
    if (d.role !== undefined) set(3, cell_(d.role, 80));
    if (d.email !== undefined) set(4, cell_(d.email, 120));
    if (d.contact !== undefined) set(5, cell_(d.contact, 40));
    if (d.message !== undefined) set(6, cell_(d.message, 1000));
    if (d.allowedGuests !== undefined) set(7, parseInt(d.allowedGuests, 10) || 1);
    if (d.companions !== undefined) set(8, JSON.stringify(d.companions || []));
    if (d.tableNumber !== undefined) set(9, cell_(d.tableNumber, 20));
    if (d.isVip !== undefined) set(10, d.isVip === true);
    if (d.status !== undefined) set(11, str_(d.status));
    if (d.addedBy !== undefined) set(12, cell_(d.addedBy, 80));
    set(14, new Date().toISOString());
    return { status: 'ok', message: 'Guest updated successfully', id: d.id };
  }

  if (action === 'delete') {
    sh.deleteRow(row);
    return { status: 'ok', message: 'Guest deleted successfully', id: d.id };
  }
  throw new Error('Invalid guests action: ' + action);
}

/* ───────── join requests ───────── */

function guestRequests_(d) {
  const sh = sheet_('guestRequests');
  const action = d.action || 'create';
  const byName = function (name) {
    const target = str_(name).toLowerCase();
    return findRow_(sh, 1, function (v) { return str_(v).toLowerCase() === target; });
  };

  if (action === 'list') {
    return rows_(sh, 6).filter(function (r) { return str_(r[0]); }).map(function (r) {
      return { Name: str_(r[0]), Email: str_(r[1]), Phone: str_(r[2]), RSVP: str_(r[3]), Guest: str_(r[4]), Message: str_(r[5]) };
    });
  }

  const values = [cell_(d.Name, 120), cell_(d.Email, 120), cell_(d.Phone, 40), cell_(d.RSVP, 20), cell_(d.Guest, 10),
    cell_(d.Message, 1000)];

  if (action === 'create') {
    if (!str_(d.Name)) throw new Error('Name is required');
    sh.appendRow(values.concat([new Date().toISOString()]));
    return { status: 'ok', message: 'Request added' };
  }
  if (action === 'update') {
    const row = byName(d.Name);
    if (row === -1) { sh.appendRow(values.concat([new Date().toISOString()])); return { status: 'ok', message: 'Request added' }; }
    sh.getRange(row, 1, 1, 6).setValues([values]);
    return { status: 'ok', message: 'Request updated' };
  }
  if (action === 'delete') {
    const row = byName(d.Name);
    if (row === -1) throw new Error('Request not found: ' + d.Name);
    sh.deleteRow(row);
    return { status: 'ok', message: 'Request deleted' };
  }
  throw new Error('Invalid guestRequests action: ' + action);
}

/* ───────── messages (wishes wall) ───────── */

function messages_(d) {
  const sh = sheet_('messages');
  const action = d.action || 'create';

  if (action === 'list') {
    const last = sh.getLastRow();
    const width = Math.max(sh.getLastColumn(), 3);
    if (last < 1) return { GoogleSheetData: [] };
    const rows = sh.getRange(1, 1, last, width).getValues().map(function (r) {
      return r.map(function (c) { return c instanceof Date ? c.toISOString() : c; });
    });
    return { GoogleSheetData: rows };
  }

  if (action === 'create') {
    const name = str_(d.name).slice(0, 80);
    const message = str_(d.message).slice(0, 1000);
    if (!name || !message) throw new Error('Name and message are required');
    const head = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 3)).getValues()[0].map(function (h) { return str_(h).toLowerCase(); });
    const col = function (word, fallback) {
      for (let i = 0; i < head.length; i++) if (head[i].indexOf(word) !== -1) return i;
      return fallback;
    };
    const row = new Array(head.length).fill('');
    row[col('timestamp', 0)] = new Date();
    row[col('name', 1)] = cell_(name);
    row[col('message', 2)] = cell_(message);
    sh.appendRow(row);
    return { status: 'ok', message: 'Message saved' };
  }
  throw new Error('Invalid messages action: ' + action);
}

/* ───────── entourage ───────── */

function entourage_(d) {
  const sh = sheet_('entourage');
  const action = d.action || 'create';
  const name = str_(d.Name);
  const nameRow = function (n) { return findRow_(sh, 1, function (v) { return str_(v) === n; }); };

  if (action === 'list') {
    return rows_(sh, 4).filter(function (r) { return str_(r[0]); }).map(function (r) {
      return { Name: str_(r[0]), RoleCategory: str_(r[1]), RoleTitle: str_(r[2]), Email: str_(r[3]) };
    });
  }

  if (action === 'create' || action === 'fill-slot') {
    if (!name) throw new Error('Name is required');
    if (nameRow(name) !== -1) throw new Error('Entourage member with this name already exists');
    if (action === 'fill-slot') {
      const cats = {};
      [d.RoleCategory].concat(d.RoleCategoryAliases || []).forEach(function (c) { if (str_(c)) cats[str_(c).toLowerCase()] = true; });
      const data = rows_(sh, 2);
      let generic = -1, target = -1;
      for (let i = data.length - 1; i >= 0; i--) {
        if (str_(data[i][0])) continue;
        const cat = str_(data[i][1]).toLowerCase();
        if (cat && cats[cat]) { target = i + 2; break; }
        if (generic === -1) generic = i + 2;
      }
      const row = target !== -1 ? target : generic;
      if (row !== -1) {
        sh.getRange(row, 1).setValue(cell_(name, 120));
        if (str_(d.RoleCategory)) sh.getRange(row, 2).setValue(cell_(d.RoleCategory, 80));
        if (str_(d.RoleTitle)) sh.getRange(row, 3).setValue(cell_(d.RoleTitle, 80));
        if (str_(d.Email)) sh.getRange(row, 4).setValue(cell_(d.Email, 120));
        return { status: 'ok', message: 'Entourage slot filled successfully', row: row };
      }
    }
    sh.appendRow([cell_(name, 120), cell_(d.RoleCategory, 80), cell_(d.RoleTitle, 80), cell_(d.Email, 120)]);
    return { status: 'ok', message: 'Entourage member added successfully' };
  }

  if (action === 'update') {
    const original = str_(d.originalName) || name;
    const row = nameRow(original);
    if (row === -1) throw new Error('Entourage member not found: ' + original);
    if (original !== name && nameRow(name) !== -1) throw new Error('Another entourage member with this name already exists');
    sh.getRange(row, 1, 1, 4).setValues([[cell_(name, 120), cell_(d.RoleCategory, 80), cell_(d.RoleTitle, 80), cell_(d.Email, 120)]]);
    return { status: 'ok', message: 'Entourage member updated successfully' };
  }

  if (action === 'delete') {
    const row = nameRow(name);
    if (row === -1) throw new Error('Entourage member not found: ' + name);
    sh.deleteRow(row);
    return { status: 'ok', message: 'Entourage member deleted successfully' };
  }
  throw new Error('Invalid entourage action: ' + action);
}

/* ───────── principal sponsors ───────── */

function sponsors_(d) {
  const sh = sheet_('sponsors');
  const action = d.action || 'create';
  const male = str_(d.MalePrincipalSponsor);
  const female = str_(d.FemalePrincipalSponsor);
  const pairRow = function (m, f) {
    const data = rows_(sh, 2);
    for (let i = 0; i < data.length; i++) if (str_(data[i][0]) === m && str_(data[i][1]) === f) return i + 2;
    return -1;
  };

  if (action === 'list') {
    return rows_(sh, 2).filter(function (r) { return str_(r[0]) || str_(r[1]); }).map(function (r) {
      return { MalePrincipalSponsor: str_(r[0]), FemalePrincipalSponsor: str_(r[1]) };
    });
  }

  if (action === 'fill-slot') {
    const side = str_(d.fillColumn).toLowerCase();
    if (side !== 'male' && side !== 'female') throw new Error('fillColumn must be "male" or "female"');
    const value = side === 'male' ? male : female;
    if (!value) throw new Error('Sponsor name is required');
    const col = side === 'male' ? 0 : 1;
    const data = rows_(sh, 2);
    for (let i = 0; i < data.length; i++) if (str_(data[i][col]) === value) throw new Error('Principal sponsor with this name already exists');
    for (let i = data.length - 1; i >= 0; i--) {
      if (!str_(data[i][col])) {
        sh.getRange(i + 2, col + 1).setValue(cell_(value, 120));
        return { status: 'ok', message: 'Principal sponsor slot filled successfully', row: i + 2 };
      }
    }
    sh.appendRow(side === 'male' ? [cell_(value, 120), ''] : ['', cell_(value, 120)]);
    return { status: 'ok', message: 'Principal sponsor added successfully' };
  }

  if (action === 'create') {
    if (!male && !female) throw new Error('At least one sponsor name is required');
    if (pairRow(male, female) !== -1) throw new Error('Principal sponsor pair already exists');
    sh.appendRow([cell_(male, 120), cell_(female, 120)]);
    return { status: 'ok', message: 'Principal sponsor added successfully' };
  }

  if (action === 'update') {
    const row = pairRow(str_(d.originalMale), str_(d.originalFemale));
    if (row === -1) throw new Error('Principal sponsor not found');
    sh.getRange(row, 1, 1, 2).setValues([[cell_(male, 120), cell_(female, 120)]]);
    return { status: 'ok', message: 'Principal sponsor updated successfully' };
  }

  if (action === 'delete') {
    const row = pairRow(male, female);
    if (row === -1) throw new Error('Principal sponsor not found');
    sh.deleteRow(row);
    return { status: 'ok', message: 'Principal sponsor deleted successfully' };
  }
  throw new Error('Invalid sponsors action: ' + action);
}

/* ───────── proposal responses ───────── */

function proposals_(d) {
  const sh = sheet_('proposals');
  const action = d.action || 'proposal';

  if (action === 'list') {
    return rows_(sh, 6).filter(function (r) { return str_(r[1]) || str_(r[2]); }).map(function (r) {
      return { id: str_(r[0]), role: str_(r[1]), name: str_(r[2]), status: str_(r[3]), submittedAt: asIso_(r[4]), category: str_(r[5]) };
    });
  }

  if (action === 'proposal') {
    const status = str_(d.status);
    if (status !== 'Confirmed' && status !== 'Declined') throw new Error('Invalid status');
    sh.appendRow([cell_(d.id || (str_(d.role) + '-' + Date.now()), 120), cell_(d.role, 80), cell_(d.name, 120), status,
      str_(d.submittedAt) || new Date().toISOString(), cell_(d.category, 80)]);
    return { status: 'ok', message: 'Proposal response saved' };
  }
  throw new Error('Invalid proposals action: ' + action);
}

/* ───────── proposal roles (dashboard edits) ───────── */

function proposalRoles_(d) {
  const sh = sheet_('proposalRoles');
  const W = SHEETS.proposalRoles.headers.length;
  const action = d.action || 'list';

  if (action === 'list') {
    return rows_(sh, W).filter(function (r) { return str_(r[0]); }).map(function (r) {
      return {
        id: str_(r[0]), title: str_(r[1]), category: str_(r[2]), type: str_(r[3]), roleCategory: str_(r[4]),
        description: str_(r[5]), hidden: r[6] === true || String(r[6]).toUpperCase() === 'TRUE', updatedAt: asIso_(r[7]),
      };
    });
  }

  const id = str_(d.id);
  if (!id) throw new Error('id is required');
  const row = findRow_(sh, 1, function (v) { return str_(v) === id; });

  if (action === 'delete') {
    if (row !== -1) sh.deleteRow(row);
    return { status: 'ok', message: 'Role removed' };
  }
  if (action === 'upsert') {
    const values = [id, cell_(d.title, 80), str_(d.category), str_(d.type), cell_(d.roleCategory, 80),
      cell_(d.description, 1000), d.hidden === true, new Date().toISOString()];
    if (row !== -1) sh.getRange(row, 1, 1, W).setValues([values]); else sh.appendRow(values);
    return { status: 'ok', message: 'Role saved' };
  }
  throw new Error('Invalid proposalRoles action: ' + action);
}

/* ───────── wedding details (single row) ───────── */

const WD_FIELDS = [
  ['couple', 'bride'], ['couple', 'brideNickname'], ['couple', 'groom'], ['couple', 'groomNickname'],
  ['wedding', 'date'], ['wedding', 'venue'], ['wedding', 'tagline'], ['theme'], ['hashtag'],
  ['ceremony', 'venue'], ['ceremony', 'address'], ['ceremony', 'time'], ['ceremony', 'googleMapsUrl'],
  ['reception', 'venue'], ['reception', 'address'], ['reception', 'time'], ['reception', 'googleMapsUrl'],
  ['narratives', 'bride'], ['narratives', 'groom'], ['narratives', 'shared'],
  ['dressCode', 'theme'], ['dressCode', 'note'], ['details', 'rsvp', 'deadline'],
  ['contact', 'bridePhone'], ['contact', 'groomPhone'], ['contact', 'email'],
];

function weddingDetails_(d) {
  const sh = sheet_('weddingDetails');
  const W = WD_FIELDS.length;
  const action = d.action || 'get';

  if (action === 'get' || action === 'list') {
    const values = sh.getLastRow() >= 2 ? sh.getRange(2, 1, 1, W).getValues()[0] : new Array(W).fill('');
    const out = {};
    WD_FIELDS.forEach(function (path, i) {
      let node = out;
      for (let p = 0; p < path.length - 1; p++) { node[path[p]] = node[path[p]] || {}; node = node[path[p]]; }
      node[path[path.length - 1]] = str_(values[i]);
    });
    return out;
  }
  if (action === 'update') {
    const values = WD_FIELDS.map(function (path) {
      let node = d;
      for (let p = 0; p < path.length && node != null; p++) node = node[path[p]];
      return cell_(node, 5000);
    });
    sh.getRange(2, 1, 1, W).setValues([values]);
    return { status: 'ok', message: 'Wedding details updated successfully' };
  }
  if (action === 'delete') {
    if (sh.getLastRow() >= 2) sh.getRange(2, 1, 1, W).clearContent();
    return { status: 'ok', message: 'Wedding details cleared successfully' };
  }
  if (action === 'initialize') return { status: 'ok', message: 'Wedding details initialized' };
  throw new Error('Invalid weddingDetails action: ' + action);
}

/* ───────── site content (whole-page editor, with history) ───────── */

function content_(d) {
  const action = d.action || 'get';
  const sh = sheet_('content');

  if (action === 'get') {
    if (sh.getLastRow() === 0) return { ok: true, content: null };
    const text = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(function (r) { return r[0]; }).join('');
    if (!text) return { ok: true, content: null };
    try { return { ok: true, content: JSON.parse(text) }; } catch (err) { return { ok: true, content: null }; }
  }

  if (action === 'save') {
    if (!d.content || typeof d.content !== 'object') throw new Error('Invalid content');
    const text = JSON.stringify(d.content);
    const rows = [];
    for (let i = 0; i < text.length; i += CHUNK) rows.push([text.slice(i, i + CHUNK)]);
    sh.clearContents();
    sh.getRange(1, 1, rows.length, 1).setNumberFormat('@').setValues(rows);

    const hist = sheet_('history');
    hist.appendRow([new Date(), text.slice(0, CHUNK)]);
    const extra = hist.getLastRow() - 1 - HISTORY_KEEP;
    if (extra > 0) hist.deleteRows(2, extra);
    return { ok: true };
  }

  if (action === 'history') {
    const hist = sheet_('history');
    return { ok: true, versions: rows_(hist, 1).map(function (r, i) { return { row: i + 2, savedAt: asIso_(r[0]) }; }).reverse() };
  }
  throw new Error('Invalid content action: ' + action);
}

/* ───────── photos (Drive) ───────── */

function photoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PHOTO_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* recreate below */ } }
  const folder = DriveApp.createFolder('Wedding Photos — ' + SpreadsheetApp.getActiveSpreadsheet().getName());
  props.setProperty('PHOTO_FOLDER_ID', folder.getId());
  return folder;
}

function subFolder_(propKey, name) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(propKey);
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* recreate below */ } }
  const folder = photoFolder_().createFolder(name);
  props.setProperty(propKey, folder.getId());
  return folder;
}

/** Couple's gallery: shared by link so the website can show them. */
function galleryFolder_() { return subFolder_('GALLERY_FOLDER_ID', 'Gallery'); }
/** Photos guests upload: kept private; the website streams approved ones through its own server. */
function guestFolder_() { return subFolder_('GUEST_FOLDER_ID', 'Guest Photos'); }

function fileIn_(folder, id) {
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(str_(id))) return null;
  try {
    const f = DriveApp.getFileById(id);
    const parents = f.getParents();
    while (parents.hasNext()) if (parents.next().getId() === folder.getId()) return f;
  } catch (err) { /* not found */ }
  return null;
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const UPLOAD_TYPES = IMAGE_TYPES.concat(['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a',
  'font/ttf', 'font/otf', 'font/woff', 'font/woff2']);

function photos_(d) {
  const action = d.action || 'list';

  if (action === 'folder') return { ok: true, url: photoFolder_().getUrl() };

  // ---- couple's gallery ----
  if (action === 'upload') {
    if (UPLOAD_TYPES.indexOf(d.mimeType) === -1) throw new Error('File type not allowed');
    const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mimeType, str_(d.name).slice(0, 150) || 'upload');
    const file = galleryFolder_().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    if (d.caption) file.setDescription(str_(d.caption).slice(0, 500));
    return { ok: true, id: file.getId(), url: 'https://lh3.googleusercontent.com/d/' + file.getId() };
  }
  if (action === 'list') {
    const out = [];
    const it = galleryFolder_().getFiles();
    while (it.hasNext()) {
      const f = it.next();
      if (f.isTrashed()) continue;
      out.push({ id: f.getId(), name: f.getName(), caption: f.getDescription() || '', mimeType: f.getMimeType(),
        created: f.getDateCreated().toISOString(), url: 'https://lh3.googleusercontent.com/d/' + f.getId() });
    }
    out.sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    return { ok: true, photos: out };
  }
  if (action === 'delete') {
    const f = fileIn_(galleryFolder_(), d.id);
    if (!f) throw new Error('Not found');
    f.setTrashed(true);
    return { ok: true };
  }

  // ---- guest uploads ("Snap & Share") ----
  if (action === 'guestUpload') {
    if (IMAGE_TYPES.indexOf(d.mimeType) === -1) throw new Error('File type not allowed');
    const guest = str_(d.guest).slice(0, 60) || 'Guest';
    const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mimeType, (guest + ' — ' + (str_(d.name) || 'photo')).slice(0, 150));
    const file = guestFolder_().createFile(blob);
    return { ok: true, id: file.getId() };
  }
  if (action === 'guestList') {
    const out = [];
    const it = guestFolder_().getFiles();
    while (it.hasNext()) {
      const f = it.next();
      if (f.isTrashed()) continue;
      const name = f.getName();
      const cut = name.indexOf(' — ');
      const st = str_(f.getDescription());
      out.push({ id: f.getId(), name: name, guest: cut > 0 ? name.slice(0, cut) : 'Guest', created: f.getDateCreated().toISOString(),
        size: f.getSize(), mimeType: f.getMimeType(), status: st === 'shown' || st === 'hidden' ? st : '' });
    }
    out.sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    return { ok: true, photos: out, folderUrl: guestFolder_().getUrl() };
  }
  if (action === 'guestData') {
    const f = fileIn_(guestFolder_(), d.id);
    if (!f || f.isTrashed()) throw new Error('Not found');
    const blob = f.getBlob();
    return { ok: true, mimeType: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
  }
  if (action === 'guestSet') {
    const f = fileIn_(guestFolder_(), d.id);
    if (!f) throw new Error('Not found');
    if (d.status === 'delete') { f.setTrashed(true); return { ok: true }; }
    if (['shown', 'hidden', ''].indexOf(d.status) === -1) throw new Error('Invalid status');
    f.setDescription(d.status);
    return { ok: true };
  }
  throw new Error('Invalid photos action: ' + action);
}
