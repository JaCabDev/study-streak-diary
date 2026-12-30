// Pure logic for streaks and weekly/monthly stats (spec 004).
// No DOM, no localStorage, no system clock: "today" always comes as a parameter
// in the format "YYYY-MM-DD" (local date).
// Reuses the local date helpers from heatmap-logic.js (no duplicates).
// Loaded in the browser with a classic <script> (after heatmap-logic.js and
// before skills-logic.js) and in Node with require().

var StreakLogic = (function () {
  // In the browser HeatmapLogic is a global; in Node we load it with require()
  var Heatmap = typeof HeatmapLogic !== "undefined" ? HeatmapLogic : require("./heatmap-logic.js");

  // Minutes are valid when they are a whole number >= 1, or a text made ONLY of
  // digits (no spaces, signs, decimals or letters) that is >= 1, such as "30".
  // 0 is not valid: studying 0 minutes is not studying (RF-5.1, RF-6.2).
  function isValidStudyMinutes(value) {
    if (typeof value === "number") {
      return Number.isInteger(value) && value >= 1;
    }
    if (typeof value === "string") {
      return /^\d+$/.test(value) && Number(value) >= 1;
    }
    return false; // true, null, undefined, objects...
  }

  // A valid study session: an object with a real "YYYY-MM-DD" date that is not
  // in the future and valid minutes (RF-5.1, RF-6.2).
  function isValidStudySession(session, todayString) {
    if (session === null || typeof session !== "object") {
      return false;
    }
    var date = Heatmap.normalizeDateString(session.fecha);
    // Same-format "YYYY-MM-DD" texts compare correctly as text
    if (date === null || date > todayString) {
      return false;
    }
    return isValidStudyMinutes(session.minutos);
  }

  // Keeps only the valid sessions; anything that is not an array gives []
  function filterValidSessions(sessions, todayString) {
    if (!Array.isArray(sessions)) {
      return [];
    }
    return sessions.filter(function (session) {
      return isValidStudySession(session, todayString);
    });
  }

  // Unique study days, from oldest to newest ("YYYY-MM-DD" texts sort correctly)
  function getStudyDays(validSessions) {
    var seen = {};
    var days = [];
    for (var i = 0; i < validSessions.length; i++) {
      var date = validSessions[i].fecha;
      if (!seen[date]) {
        seen[date] = true;
        days.push(date);
      }
    }
    return days.sort();
  }

  // SHARED LOGIC (RF-5.2): streak of each study day = consecutive days ending that day.
  // It receives sessions that are already valid.
  function getStreakByDay(validSessions) {
    var days = getStudyDays(validSessions);
    var streakByDay = {};
    for (var i = 0; i < days.length; i++) {
      var previous = streakByDay[Heatmap.addLocalDays(days[i], -1)];
      streakByDay[days[i]] = previous ? previous + 1 : 1;
    }
    return streakByDay;
  }

  // Consecutive days ending today; if today has no session but yesterday does,
  // the streak is still alive and counts from yesterday (RF-2)
  function getCurrentStreak(sessions, todayString) {
    var streakByDay = getStreakByDay(filterValidSessions(sessions, todayString));
    return streakByDay[todayString] || streakByDay[Heatmap.addLocalDays(todayString, -1)] || 0;
  }

  // Longest run of consecutive days ever (RF-3)
  function getBestStreak(sessions, todayString) {
    var streakByDay = getStreakByDay(filterValidSessions(sessions, todayString));
    var best = 0;
    for (var day in streakByDay) {
      if (streakByDay[day] > best) {
        best = streakByDay[day];
      }
    }
    return best;
  }

  // Minutes of the valid sessions from Monday of this week to today (RF-4.1)
  function getWeekMinutes(sessions, todayString) {
    var monday = Heatmap.addLocalDays(todayString, -Heatmap.getWeekdayIndexMondayFirst(todayString));
    var total = 0;
    var valid = filterValidSessions(sessions, todayString);
    for (var i = 0; i < valid.length; i++) {
      if (valid[i].fecha >= monday && valid[i].fecha <= todayString) {
        total += Number(valid[i].minutos);
      }
    }
    return total;
  }

  // Unique study days from day 1 of this month to today (RF-4.2)
  function getMonthStudyDays(sessions, todayString) {
    var firstDay = todayString.slice(0, 7) + "-01";
    var days = getStudyDays(filterValidSessions(sessions, todayString));
    return days.filter(function (day) {
      return day >= firstDay && day <= todayString;
    }).length;
  }

  // Sessions to show in the history (RF-8): only the valid ones, newest date
  // first and, on the same day, the one saved later (higher id) first.
  // Invalid sessions are hidden but stay saved. Returns a new array.
  function getHistorySessions(sessions, todayString) {
    var valid = filterValidSessions(sessions, todayString);
    valid.sort(function (a, b) {
      if (a.fecha > b.fecha) {
        return -1;
      }
      if (a.fecha < b.fecha) {
        return 1;
      }
      return (b.id || 0) - (a.id || 0);
    });
    return valid;
  }

  return {
    isValidStudySession: isValidStudySession,
    getStreakByDay: getStreakByDay,
    getCurrentStreak: getCurrentStreak,
    getBestStreak: getBestStreak,
    getWeekMinutes: getWeekMinutes,
    getMonthStudyDays: getMonthStudyDays,
    getHistorySessions: getHistorySessions
  };
})();

// Export for Node tests only (the browser uses the global StreakLogic).
if (typeof module !== "undefined" && module.exports) {
  module.exports = StreakLogic;
}
