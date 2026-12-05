// Date utilities for ShopLedger (Indian DD/MM/YYYY format)

function pad2(n) {
  return ('0' + n).slice(-2);
}

exports.today = function () {
  var d = new Date();
  return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
};

function isValidDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1) return false;
  var days = [31, (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 29 : 28,
    31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= days[month - 1];
}

// Added for date-picker filtering (Vikram, Oct 2021)
// Accepts either DD/MM/YYYY or YYYY-MM-DD and normalizes for string comparison
exports.normalizeDateKey = function (str) {
  if (!str) return '';
  var s = String(str).trim();
  var isoParts = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoParts) {
    return isValidDate(Number(isoParts[1]), Number(isoParts[2]), Number(isoParts[3])) ? s : '';
  }

  var localParts = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (localParts) {
    if (!isValidDate(Number(localParts[3]), Number(localParts[2]), Number(localParts[1]))) return '';
    // ISO order sorts chronologically when compared as strings.
    return localParts[3] + '-' + localParts[2] + '-' + localParts[1];
  }
  return '';
};

exports.getFiscalYear = function (dateStr) {
  var s = exports.normalizeDateKey(dateStr);
  var parts = s.split('-');
  if (parts.length !== 3) return 'FY21-22';
  var month = parseInt(parts[1], 10);
  var year = parseInt(parts[0], 10);
  if (month >= 4) {
    return 'FY' + String(year).slice(-2) + '-' + String(year + 1).slice(-2);
  }
  return 'FY' + String(year - 1).slice(-2) + '-' + String(year).slice(-2);
};
