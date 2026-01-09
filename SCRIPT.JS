// =====================
// Wordly SPA Script
// =====================

// References to DOM elements
const form = document.getElementById('search-form');
const input = document.getElementById('word-input');
const resultsDiv = document.getElementById('results');
const favoritesDiv = document.getElementById('favorites');

// Array to store favorite words
let favoriteWords = [];

// Function to display error messages
function showError(message) {
  resultsDiv.innerHTML = `<p class="error-message">${message}</p>`;
}

// Function to display word data
function displayWord(data) {
  const word = data.word || 'N/A';
  const phonetic = data.phonetic ? ` /${data.phonetic}/ ` : '';
  const meanings = data.meanings || [];
  const phonetics = data.phonetics || [];

  // Start building HTML
  let html = `<div class="result-header">
                <span class="result-word">${word}${phonetic}</span>`;

  // Add Save Word button
  html += `<button class="save-word-btn">${favoriteWords.includes(word) ? '★ Saved' : '☆ Save Word'}</button>
           </div>`;

  // Audio playback if available
  const audio = phonetics.find(p => p.audio);
  if (audio) {
    html += `<audio controls src="${audio.audio}"></audio>`;
  }

  // Loop through meanings
  meanings.forEach((meaning) => {
    const partOfSpeech = meaning.partOfSpeech || '';
    const definitions = meaning.definitions || [];

    definitions.forEach((def) => {
      const definition = def.definition || '';
      const example = def.example ? ` Example: ${def.example}` : '';
      const synonyms = def.synonyms && def.synonyms.length > 0 ? ` Synonyms: ${def.synonyms.join(', ')}` : '';

      html += `
        <div class="result-definition">
          <strong>${partOfSpeech}</strong>: ${definition}${example}${synonyms}
        </div>
      `;
    });
  });

  resultsDiv.innerHTML = html;

  // Add event listener for Save Word button
  const saveBtn = document.querySelector('.save-word-btn');
  saveBtn.addEventListener('click', () => saveWord(word));
}

// Function to save favorite words
function saveWord(word) {
  if (!favoriteWords.includes(word)) {
    favoriteWords.push(word);
  }
  updateFavorites();
  displayWord({ word, meanings: [], phonetic: '', phonetics: [] }); // update button state
}

// Function to display favorite words
function updateFavorites() {
  if (favoriteWords.length === 0) {
    favoritesDiv.innerHTML = '<p>No favorite words yet.</p>';
    return;
  }

  favoritesDiv.innerHTML = '<h3>Favorite Words:</h3><ul>' +
    favoriteWords.map(w => `<li>${w}</li>`).join('') +
    '</ul>';
}

// Form submit event
form.addEventListener('submit', (e) => {
  e.preventDefault(); // prevent page reload
  const word = input.value.trim();
  if (!word) {
    showError('Please enter a word.');
    return;
  }

  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error('Word not found.');
      }
      return response.json();
    })
    .then((data) => {
      displayWord(data[0]);
    })
    .catch((err) => {
      showError(err.message);
    });
});

// Initialize favorites section
updateFavorites();
