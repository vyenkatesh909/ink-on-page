// Runs when you click the toolbar icon or press Alt+Shift+D.
// It injects content.js into the current tab, which opens (or closes) the ink layer.
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
  } catch (err) {
    // Chrome blocks extensions on its own pages (chrome://, the Web Store, the new-tab page).
    console.warn("Ink on Page can't run on this page:", err);
  }
});
