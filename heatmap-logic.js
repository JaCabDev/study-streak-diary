// Pure logic for the activity heat map (spec 001).
// No DOM, no localStorage, no system clock: "today" always comes as a parameter
// in the format "YYYY-MM-DD" (local date).
// Loaded in the browser with a classic <script> and in Node with require().

var HeatmapLogic = (function () {
  var WINDOW_DAYS = 84;
  var MONTH_NAMES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  // ---------------------
  // Validation
  // ---------------------

  // Returns the date if it is a real "YYYY-MM-DD" date, or null otherwise.
  function normalizeDateString(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return null;
    }
    var date = toLocalDate(value);
    // Rejects impossible dates such as 2026-02-30 (JavaScript would roll them over)
    if (toDateString(date) !== value) {
      return null;
    }
    return value;
  }

  // Minutes are valid when they are a whole number >= 0 (0 is valid).
  // Text with only digits (e.g. "30") is accepted too, as it is a number.
  function parseMinutes(value) {
    if (typeof value === "string" && /^\d+$/.test(value.trim())) {
      return Number(value.trim());
    }
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      return value;
    }
    return null;
  }

  function isValidMinutes(value) {
    return parseMinutes(value) !== null;
  }

  // ---------------------
  // Local dates (never toISOString() nor new Date("YYYY-MM-DD"))
  // ---------------------

  function toLocalDate(dateString) {
    var parts = dateString.split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function toDateString(date) {
    var year = String(date.getFullYear()).padStart(4, "0");
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function addLocalDays(dateString, days) {
    var date = toLocalDate(dateString);
    return toDateString(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
  }

  // 0 = Monday ... 6 = Sunday
  function getWeekdayIndexMondayFirst(dateString) {
    return (toLocalDate(dateString).getDay() + 6) % 7;
  }

  // ---------------------
  // Window and minutes
  // ---------------------

  // Exactly `totalDays` days ending today (included), oldest first.
  function getHeatmapWindowDays(todayString, totalDays) {
    var count = totalDays || WINDOW_DAYS;
    if (normalizeDateString(todayString) === null) {
      return [];
    }
    var days = [];
    for (var i = count - 1; i >= 0; i--) {
      days.push(addLocalDays(todayString, -i));
    }
    return days;
  }

  // Sums the valid minutes of each day inside the window.
  // Ignores invalid dates, future dates, dates outside the window and invalid minutes.
  // Returns an object { "YYYY-MM-DD": minutes }.
  function buildMinutesByDay(sessions, todayString, windowDays) {
    var minutesByDay = {};
    if (!Array.isArray(sessions)) {
      return minutesByDay;
    }

    var inWindow = {};
    for (var i = 0; i < windowDays.length; i++) {
      inWindow[windowDays[i]] = true;
    }

    for (var j = 0; j < sessions.length; j++) {
      var session = sessions[j];
      if (!session || typeof session !== "object") {
        continue;
      }
      var date = normalizeDateString(session.fecha);
      if (date === null || date > todayString || !inWindow[date]) {
        continue;
      }
      var minutes = parseMinutes(session.minutos);
      if (minutes === null) {
        continue;
      }
      minutesByDay[date] = (minutesByDay[date] || 0) + minutes;
    }

    return minutesByDay;
  }

  // 0: no study, 1: 1-29, 2: 30-59, 3: 60-119, 4: 120 or more
  function getIntensityLevel(minutes) {
    if (typeof minutes !== "number" || !(minutes > 0)) {
      return 0;
    }
    if (minutes >= 120) return 4;
    if (minutes >= 60) return 3;
    if (minutes >= 30) return 2;
    return 1;
  }

  // ---------------------
  // Texts
  // ---------------------

  // "2026-12-29" -> "29/12/26"
  function formatHeatmapDate(dateString) {
    var parts = dateString.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0].slice(2);
  }

  function formatHeatmapMinutes(minutes) {
    return minutes > 0 ? minutes + " min" : "Sin estudio";
  }

  // "29/12/26 — 75 min" or "29/12/26 — Sin estudio"
  function formatHeatmapDetail(dateString, minutes) {
    return formatHeatmapDate(dateString) + " — " + formatHeatmapMinutes(minutes);
  }

  // Screen reader label: "29/12/26, 75 min" or "29/12/26, sin estudio"
  function formatAccessibleLabel(dateString, minutes) {
    var value = minutes > 0 ? minutes + " min" : "sin estudio";
    return formatHeatmapDate(dateString) + ", " + value;
  }

  // ---------------------
  // Full model ready to paint
  // ---------------------

  // Returns { days, weeks, monthLabels }:
  // - days: one entry per day of the window (84).
  // - weeks: Monday-Sunday columns; null = slot outside the window (not painted).
  // - monthLabels: { weekIndex, label } each time the month changes.
  function buildHeatmapModel(sessions, todayString, totalDays) {
    var windowDays = getHeatmapWindowDays(todayString, totalDays);
    if (windowDays.length === 0) {
      return { days: [], weeks: [], monthLabels: [] };
    }

    var minutesByDay = buildMinutesByDay(sessions, todayString, windowDays);
    var days = [];
    var dayByDate = {};

    for (var i = 0; i < windowDays.length; i++) {
      var date = windowDays[i];
      var minutes = minutesByDay[date] || 0;
      var day = {
        date: date,
        minutes: minutes,
        level: getIntensityLevel(minutes),
        weekdayIndex: getWeekdayIndexMondayFirst(date),
        label: formatAccessibleLabel(date, minutes),
        detail: formatHeatmapDetail(date, minutes)
      };
      days.push(day);
      dayByDate[date] = day;
    }

    // Columns go from the Monday of the first day to the week of today
    var firstDay = windowDays[0];
    var weekStart = addLocalDays(firstDay, -getWeekdayIndexMondayFirst(firstDay));
    var weeks = [];

    while (weekStart <= todayString) {
      var week = [];
      for (var d = 0; d < 7; d++) {
        week.push(dayByDate[addLocalDays(weekStart, d)] || null);
      }
      weeks.push(week);
      weekStart = addLocalDays(weekStart, 7);
    }

    var monthLabels = [];
    var lastMonth = null;
    for (var w = 0; w < weeks.length; w++) {
      var firstInWeek = null;
      for (var k = 0; k < 7 && !firstInWeek; k++) {
        firstInWeek = weeks[w][k];
      }
      var month = Number(firstInWeek.date.slice(5, 7));
      if (month !== lastMonth) {
        monthLabels.push({ weekIndex: w, label: MONTH_NAMES[month - 1] });
        lastMonth = month;
      }
    }

    return { days: days, weeks: weeks, monthLabels: monthLabels };
  }

  return {
    WINDOW_DAYS: WINDOW_DAYS,
    normalizeDateString: normalizeDateString,
    isValidMinutes: isValidMinutes,
    addLocalDays: addLocalDays,
    getWeekdayIndexMondayFirst: getWeekdayIndexMondayFirst,
    getHeatmapWindowDays: getHeatmapWindowDays,
    buildMinutesByDay: buildMinutesByDay,
    getIntensityLevel: getIntensityLevel,
    formatHeatmapDate: formatHeatmapDate,
    formatHeatmapMinutes: formatHeatmapMinutes,
    formatHeatmapDetail: formatHeatmapDetail,
    formatAccessibleLabel: formatAccessibleLabel,
    buildHeatmapModel: buildHeatmapModel
  };
})();

// Export for Node tests only (the browser uses the global HeatmapLogic).
if (typeof module !== "undefined" && module.exports) {
  module.exports = HeatmapLogic;
}
