// Pure logic for keyboard navigation in the tab bar (spec 003).
// No DOM, no localStorage. It does not use dates, so it needs no "today".
// Loaded in the browser with a classic <script> and in Node with require().

var TabsLogic = (function () {
  // Returns the index of the tab to activate for a key press,
  // or -1 when the key is not a navigation key (or the input is invalid).
  function getNextTabIndex(currentIndex, key, tabCount) {
    if (tabCount < 1 || currentIndex < 0 || currentIndex > tabCount - 1) {
      return -1;
    }
    if (key === "ArrowRight") {
      return (currentIndex + 1) % tabCount;
    }
    if (key === "ArrowLeft") {
      return (currentIndex - 1 + tabCount) % tabCount;
    }
    if (key === "Home") {
      return 0;
    }
    if (key === "End") {
      return tabCount - 1;
    }
    return -1;
  }

  return {
    getNextTabIndex: getNextTabIndex
  };
})();

// Export for Node tests only (the browser uses the global TabsLogic).
if (typeof module !== "undefined" && module.exports) {
  module.exports = TabsLogic;
}
