// Pure logic for the skills radar (spec 002).
// No DOM, no localStorage, no system clock: "today" always comes as a parameter
// in the format "YYYY-MM-DD" (local date).
// Reuses the valid-session rule and the days-in-a-row logic from
// streak-logic.js (spec 004), which uses the date helpers of heatmap-logic.js.
// Loaded in the browser with a classic <script> (after heatmap-logic.js and
// streak-logic.js) and in Node with require().

var SkillsLogic = (function () {
  // In the browser StreakLogic is a global (loaded before this file); in Node we
  // load it with require(). It already uses heatmap-logic.js for the dates.
  var Streak = typeof StreakLogic !== "undefined" ? StreakLogic : require("./streak-logic.js");

  var MAX_STREAK_MULTIPLIER = 2;
  var DIFFICULTY_MULTIPLIERS = { facil: 1, media: 1.5, dificil: 2 };

  // ---------------------
  // Difficulty
  // ---------------------

  // Only "facil", "media" or "dificil" are valid; anything else counts as "media".
  function normalizeDifficulty(value) {
    if (value === "facil" || value === "media" || value === "dificil") {
      return value;
    }
    return "media";
  }

  function getDifficultyMultiplier(difficulty) {
    return DIFFICULTY_MULTIPLIERS[normalizeDifficulty(difficulty)];
  }

  // ---------------------
  // Valid sessions and streak of that day
  // ---------------------

  // A session counts when it follows the shared rule of spec 004: real date not
  // after today and whole minutes >= 1 (0 minutes is not studying).
  function isValidSession(session, todayString) {
    return Streak.isValidStudySession(session, todayString);
  }

  // Returns { "YYYY-MM-DD": streak of that day } using the days with at least one
  // valid session of any subject. Several sessions on the same day count as one day.
  // The days in a row come from the shared logic in streak-logic.js (spec 004, RF-5.2).
  function buildStreakByDay(sessions, todayString) {
    if (!Array.isArray(sessions)) {
      return {};
    }
    return Streak.getStreakByDay(sessions.filter(function (session) {
      return isValidSession(session, todayString);
    }));
  }

  // 1 + 0.1 per day of streak, never more than x2.
  // Written as (10 + streak) / 10 so that 3 days gives exactly 1.3.
  function getStreakMultiplier(streak) {
    if (typeof streak !== "number" || !(streak > 0)) {
      return 1;
    }
    return Math.min(MAX_STREAK_MULTIPLIER, (10 + streak) / 10);
  }

  // ---------------------
  // Experience (XP)
  // ---------------------

  // XP of one valid session: minutes x difficulty saved in the session x streak of that day.
  // Uses the session's own difficulty, so changing the subject later does not change it.
  // The result keeps its decimals; rounding is only for display.
  function getSessionXp(session, streakByDay) {
    var minutes = Number(session.minutos);
    var streak = streakByDay[session.fecha];
    return minutes * getDifficultyMultiplier(session.dificultad) * getStreakMultiplier(streak);
  }

  // ---------------------
  // Levels
  // ---------------------

  var FIRST_LEVEL_COST = 30; // XP to go from level 1 to level 2
  var LEVEL_COST_STEP = 15;  // each next level costs 15 XP more than the previous one

  // Total XP needed to reach a level: level 1 = 0, level 2 = 30, level 3 = 75, level 4 = 135...
  function getXpForLevel(level) {
    var steps = level - 1;
    return FIRST_LEVEL_COST * steps + LEVEL_COST_STEP * steps * (steps - 1) / 2;
  }

  // Level data for an amount of XP. XP is always shown rounded down, and the
  // missing XP is calculated from the shown XP, so it is never 0 before levelling up.
  function getLevelInfo(xp) {
    var shownXp = typeof xp === "number" && xp > 0 ? Math.floor(xp) : 0;

    var level = 1;
    while (getXpForLevel(level + 1) <= shownXp) {
      level++;
    }

    var currentLevelXp = getXpForLevel(level);
    var nextLevelXp = getXpForLevel(level + 1);
    var progress = (shownXp - currentLevelXp) / (nextLevelXp - currentLevelXp);

    return {
      level: level,
      shownXp: shownXp,
      nextLevelXp: nextLevelXp,
      missingXp: nextLevelXp - shownXp,
      progress: progress,
      levelWithProgress: level + progress
    };
  }

  // ---------------------
  // Groups
  // ---------------------

  var DEFAULT_GROUP_NAME = "General";
  var MIN_GROUPS_FOR_RADAR = 3;

  // Text without spaces at both ends; empty or missing means "General".
  function getGroupText(value) {
    var text = typeof value === "string" ? value.trim() : "";
    return text === "" ? DEFAULT_GROUP_NAME : text;
  }

  // Key used to compare groups: "Idiomas", " idiomas " and "IDIOMAS" are the same group.
  function getGroupKey(value) {
    return getGroupText(value).toLowerCase();
  }

  // ---------------------
  // Full model
  // ---------------------

  // Returns { subjects, groups, orphanXp, showRadar }:
  // - subjects: one entry per subject in the list order, with its current difficulty,
  //   its group, its total XP and its level data.
  // - groups: in order of first appearance, named like their first subject, with the
  //   total XP of their subjects. XP of deleted subjects (orphanXp) goes to "General".
  // - showRadar: true when there are at least 3 groups.
  function buildSkillsModel(sessions, config, todayString) {
    var names = config && Array.isArray(config.asignaturas) ? config.asignaturas : [];
    var details = config && config.detalles && typeof config.detalles === "object" ? config.detalles : {};

    var subjects = [];
    var subjectByName = {};
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      if (typeof name !== "string" || name === "" || subjectByName[name]) {
        continue;
      }
      var detail = details[name] && typeof details[name] === "object" ? details[name] : {};
      var subject = {
        name: name,
        difficulty: normalizeDifficulty(detail.dificultad),
        groupKey: getGroupKey(detail.grupo),
        groupName: getGroupText(detail.grupo),
        xp: 0
      };
      subjects.push(subject);
      subjectByName[name] = subject;
    }

    var orphanXp = 0;
    var validSessions = Array.isArray(sessions) ? sessions : [];
    var streakByDay = buildStreakByDay(validSessions, todayString);

    for (var j = 0; j < validSessions.length; j++) {
      var session = validSessions[j];
      if (!isValidSession(session, todayString)) {
        continue;
      }
      var xp = getSessionXp(session, streakByDay);
      // Exact name match: "inglés" is not "Inglés"
      if (typeof session.tema === "string" && subjectByName[session.tema]) {
        subjectByName[session.tema].xp += xp;
      } else {
        orphanXp += xp;
      }
    }

    for (var k = 0; k < subjects.length; k++) {
      subjects[k].info = getLevelInfo(subjects[k].xp);
    }

    // Groups in order of first appearance
    var groups = [];
    var groupByKey = {};
    for (var g = 0; g < subjects.length; g++) {
      var key = subjects[g].groupKey;
      if (!groupByKey[key]) {
        groupByKey[key] = { key: key, name: subjects[g].groupName, xp: 0, subjects: [] };
        groups.push(groupByKey[key]);
      }
      groupByKey[key].subjects.push(subjects[g]);
      groupByKey[key].xp += subjects[g].xp;
    }

    // XP of deleted subjects goes to "General" (created only if it receives XP)
    if (orphanXp > 0) {
      var generalKey = getGroupKey(DEFAULT_GROUP_NAME);
      if (!groupByKey[generalKey]) {
        groupByKey[generalKey] = { key: generalKey, name: DEFAULT_GROUP_NAME, xp: 0, subjects: [] };
        groups.push(groupByKey[generalKey]);
      }
      groupByKey[generalKey].xp += orphanXp;
    }

    for (var h = 0; h < groups.length; h++) {
      groups[h].info = getLevelInfo(groups[h].xp);
    }

    return {
      subjects: subjects,
      groups: groups,
      orphanXp: orphanXp,
      showRadar: groups.length >= MIN_GROUPS_FOR_RADAR
    };
  }

  // ---------------------
  // Radar
  // ---------------------

  var MIN_RADAR_SCALE = 5;

  // The radar goes from 0 to the highest whole level + 1, and never less than 5,
  // so at the beginning the chart does not look full.
  function getRadarScale(groups) {
    var highestLevel = 0;
    for (var i = 0; i < groups.length; i++) {
      highestLevel = Math.max(highestLevel, groups[i].info.level);
    }
    return Math.max(MIN_RADAR_SCALE, highestLevel + 1);
  }

  // Position of each point of the radar: the first one at the top, then clockwise.
  // The distance to the centre is value / scale x radius (never more than the radius).
  function getRadarPoints(values, scaleMax, centerX, centerY, radius) {
    var points = [];
    for (var i = 0; i < values.length; i++) {
      var angle = -Math.PI / 2 + (2 * Math.PI * i) / values.length;
      var distance = radius * Math.min(values[i] / scaleMax, 1);
      points.push({
        x: centerX + distance * Math.cos(angle),
        y: centerY + distance * Math.sin(angle)
      });
    }
    return points;
  }

  // ---------------------
  // Default details
  // ---------------------

  // Returns a copy of the configuration where each subject that has default values
  // gets the group and difficulty it is missing. Values already saved by the user
  // (even an empty group) are kept as they are.
  function applyDefaultDetails(config, defaults) {
    var savedDetails = config.detalles || {};
    var details = {};
    for (var name in savedDetails) {
      details[name] = Object.assign({}, savedDetails[name]);
    }

    for (var i = 0; i < config.asignaturas.length; i++) {
      var subject = config.asignaturas[i];
      var defaultDetail = defaults[subject];
      if (!defaultDetail) {
        continue;
      }
      var detail = details[subject] || {};
      if (detail.grupo === undefined) {
        detail.grupo = defaultDetail.grupo;
      }
      if (detail.dificultad === undefined) {
        detail.dificultad = defaultDetail.dificultad;
      }
      details[subject] = detail;
    }

    return { asignaturas: config.asignaturas.slice(), detalles: details };
  }

  return {
    applyDefaultDetails: applyDefaultDetails,
    getRadarScale: getRadarScale,
    getRadarPoints: getRadarPoints,
    getGroupKey: getGroupKey,
    buildSkillsModel: buildSkillsModel,
    getXpForLevel: getXpForLevel,
    getLevelInfo: getLevelInfo,
    normalizeDifficulty: normalizeDifficulty,
    getDifficultyMultiplier: getDifficultyMultiplier,
    getSessionXp: getSessionXp,
    isValidSession: isValidSession,
    buildStreakByDay: buildStreakByDay,
    getStreakMultiplier: getStreakMultiplier
  };
})();

// Export for Node tests only (the browser uses the global SkillsLogic).
if (typeof module !== "undefined" && module.exports) {
  module.exports = SkillsLogic;
}
