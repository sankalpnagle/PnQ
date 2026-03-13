/* 1> create a function that will take two parameters one is access key second text that will return suggestion 
 if present else if word is complete it will add to our suggestion list.

 2> It should be scalable recent or most used on top and least will be on down (less least it will pop out automatically)

 3> output should be the single text but it can be scalable in future if want it has to return a whole list (array).

 4> it should be saved on localStorage.

 5> for each access key it should not more than 15 suggestion.

 6> same again non used it has to pop out.

 7> structure should like this following or it can be modified accordingly.


    {
   
     "keywords":["Health", "Health and business","Daily Checkup"] ,
     "authors":["Sidd","GPT Bro","John Bhai"] 
    }

  8> code should be in less comments and modular (if class is suitable we can use that also).

  9> it will used on onchange so it should more scalable
*/

// getSuggestions.js
const STORAGE_KEY = "suggestionsDB";
const MAX_SUGGESTIONS = 15;

class SuggestionManager {
  constructor() {
    this.db = this._load();
  }

  _load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  _save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
  }

  /**
   * Get matching suggestions for the current input (no write to storage)
   */
  match(accessKey, text) {
    const list = this.db[accessKey] || [];
    return text
      ? list.filter((item) => item.toLowerCase().startsWith(text.toLowerCase()))
      : list;
  }

  /**
   * Commit a final/complete word to storage (e.g., on blur/enter)
   */
  add(accessKey, text) {
    if (!accessKey || !text) return;
    if (!this.db[accessKey]) this.db[accessKey] = [];

    const list = this.db[accessKey];
    const idx = list.indexOf(text);
    if (idx !== -1) list.splice(idx, 1); // move to top if exists
    list.unshift(text);

    if (list.length > MAX_SUGGESTIONS) list.length = MAX_SUGGESTIONS;
    this._save();
  }
}

const suggestionManager = new SuggestionManager();

/**
 * Hook-style API:
 *   - call getMatches() on every onChange
 *   - call addSuggestion() when user confirms input
 */
export function getMatches(accessKey, text) {
  return suggestionManager.match(accessKey, text);
}
export function addSuggestion(accessKey, text) {
  suggestionManager.add(accessKey, text);
}
