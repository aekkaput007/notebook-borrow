/**
 * Google Apps Script สำหรับรับข้อมูลยืม-คืนโน้ตบุ๊กจาก Express Backend
 * - บันทึก/อัปเดตแถวข้อมูลลง Google Sheet
 * - แปลงรูปภาพ Base64 (ใบแนบข้อความ และ ลายเซ็นผู้ส่งคืน) เซฟลง Google Drive และใส่ลิงก์ลงใน Sheet
 */

// ====== ตั้งค่าก่อน Deploy ======
var SECRET_TOKEN = 'CHANGE_ME_TO_A_STRONG_SECRET_TOKEN'; // ตั้งให้ตรงกับ GOOGLE_APPS_SCRIPT_SECRET ใน .env / Render
var SHEET_NAME = 'ประวัติการยืมคืน';
var DRIVE_FOLDER_NAME = 'Notebook_Borrow_Attachments';
// ตั้งเป็น true หากต้องการให้คนที่เปิดลิงก์ใน Sheet ดูรูปได้โดยไม่ต้องขอสิทธิ์ Drive (แนะนำ false เพื่อความเป็นส่วนตัว)
var SHARE_IMAGE_ANYONE_WITH_LINK = false;

var HEADERS = [
  'Record ID',
  'หมายเลขเครื่อง',
  'Serial Number',
  'ชื่อผู้ยืม',
  'หน่วยงาน/แผนก',
  'เบอร์โทร',
  'วันที่ยืม',
  'กำหนดคืน',
  'วันที่คืนจริง',
  'ผู้ส่งคืนเครื่อง',
  'สถานะ',
  'วัตถุประสงค์',
  'หมายเหตุ',
  'ลิงก์ใบแนบข้อความ',
  'ลิงก์ลายเซ็นผู้ส่งคืน',
  'อัปเดตล่าสุด'
];

function doGet() {
  return jsonResponse({
    success: true,
    message: 'Notebook Borrow Google Sheets Webhook is active.'
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, message: 'Empty request body' });
    }

    var payload = JSON.parse(e.postData.contents);
    if (!payload || payload.secret_token !== SECRET_TOKEN) {
      return jsonResponse({ success: false, message: 'Unauthorized: Invalid SECRET_TOKEN' });
    }

    var action = payload.action; // 'borrow' | 'return'
    var record = payload.record || {};
    var sheet = getOrCreateSheet_();
    var folder = getOrCreateFolder_(DRIVE_FOLDER_NAME);
    var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');

    if (action === 'borrow') {
      var attachmentUrl = '';
      if (record.attachment_image) {
        var memoName = 'memo-nb' + (record.device_number || '') + '-rec' + (record.id || Date.now());
        attachmentUrl = saveBase64ImageToDrive_(folder, record.attachment_image, memoName);
      }

      var rowData = buildRowData_(record, attachmentUrl, '', nowStr);
      var existingRow = findRowByRecordId_(sheet, record.id);
      if (existingRow > 0) {
        sheet.getRange(existingRow, 1, 1, HEADERS.length).setValues([rowData]);
      } else {
        sheet.appendRow(rowData);
      }

      return jsonResponse({
        success: true,
        action: 'borrow',
        record_id: record.id,
        attachment_url: attachmentUrl
      });
    }

    if (action === 'return') {
      var signatureUrl = '';
      if (record.return_signature) {
        var sigName = 'sig-nb' + (record.device_number || '') + '-rec' + (record.id || Date.now());
        signatureUrl = saveBase64ImageToDrive_(folder, record.return_signature, sigName);
      }

      var targetRow = findRowByRecordId_(sheet, record.id);
      if (targetRow > 0) {
        // คงลิงก์ใบแนบเดิมไว้ (คอลัมน์ที่ 14) และอัปเดตเฉพาะข้อมูลการคืน
        var existingAttachmentUrl = sheet.getRange(targetRow, 14).getValue();
        var updatedRow = buildRowData_(record, existingAttachmentUrl, signatureUrl, nowStr);
        sheet.getRange(targetRow, 1, 1, HEADERS.length).setValues([updatedRow]);
      } else {
        // กรณีเคยยืมไว้ก่อนเปิดใช้ Google Sheet Sync: บันทึกทั้งแถวใหม่ให้ครบ
        var fallbackAttachmentUrl = '';
        if (record.attachment_image) {
          var fallbackMemo = 'memo-nb' + (record.device_number || '') + '-rec' + (record.id || Date.now());
          fallbackAttachmentUrl = saveBase64ImageToDrive_(folder, record.attachment_image, fallbackMemo);
        }
        var newRow = buildRowData_(record, fallbackAttachmentUrl, signatureUrl, nowStr);
        sheet.appendRow(newRow);
      }

      return jsonResponse({
        success: true,
        action: 'return',
        record_id: record.id,
        signature_url: signatureUrl
      });
    }

    return jsonResponse({ success: false, message: 'Unsupported action: ' + action });
  } catch (err) {
    return jsonResponse({ success: false, message: err.message });
  } finally {
    lock.releaseLock();
  }
}

function buildRowData_(record, attachmentUrl, signatureUrl, nowStr) {
  var statusLabel = record.status === 'returned' ? 'คืนแล้ว' : 'กำลังยืม';
  return [
    record.id || '',
    record.device_number || '',
    record.serial_number || '',
    record.borrower_name || '',
    record.department || '',
    record.phone_number || '',
    record.borrow_date || '',
    record.expected_return_date || '',
    record.actual_return_date || '-',
    record.returned_by || '-',
    statusLabel,
    record.purpose || '-',
    record.notes || '-',
    attachmentUrl || '-',
    signatureUrl || '-',
    nowStr
  ];
}

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1e1b4b');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findRowByRecordId_(sheet, recordId) {
  if (!recordId) return -1;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;

  var idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  var target = String(recordId);
  for (var i = idValues.length - 1; i >= 0; i--) {
    if (String(idValues[i][0]) === target) {
      return i + 2;
    }
  }
  return -1;
}

function getOrCreateFolder_(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(folderName);
}

function saveBase64ImageToDrive_(folder, dataUrl, baseFileName) {
  var match = String(dataUrl).match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return '';

  var mimeType = match[1];
  var base64Data = match[2];
  var ext = mimeType.split('/')[1].replace('jpeg', 'jpg').replace('+xml', '');
  var bytes = Utilities.base64Decode(base64Data);
  var blob = Utilities.newBlob(bytes, mimeType, baseFileName + '.' + ext);
  var file = folder.createFile(blob);

  if (SHARE_IMAGE_ANYONE_WITH_LINK) {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }

  return file.getUrl();
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
