// Selecting necessary DOM elements
const wrapper = document.querySelector(".wrapper"), // Main container
  searchInput = wrapper.querySelector("input"), // Input field
  synonymsContainer = document.querySelector(".synonyms .list"), // Synonyms container
  infoText = wrapper.querySelector(".info-text"), // Text for displaying messages
  volumeIcon = document.querySelector(".word i"), // Speaker icon for pronunciation
  voiceButton = document.getElementById("voiceButton"); // 🎙️ Voice Search Button
(closeButton = document.getElementById("closeBtn")), // ❌ Close button
  (removeIcon = wrapper.querySelector(".search span"));

let audio; // Global variable for audio pronunciation

// Function to handle API data
function data(result, word) {
  // If API returns an error (word not found), display a message
  if (!Array.isArray(result) || result.length === 0 || result.title) {
    infoText.innerHTML = `Can't find the meaning of <span>"${word}"</span>. Please try another word.`;
    return;
  }

  console.log("API Response:", result); // Debugging: Check API response in console
  wrapper.classList.add("active"); // Add active class to show results
  // Extract necessary data safely
  let wordData = result[0]; // First entry from the API response
  let phonetics = wordData.phonetics?.find((p) => p.audio) || {}; // Get phonetics with audio if available
  let partOfSpeech = wordData.meanings?.[0]?.partOfSpeech || "N/A"; // Get part of speech
  let firstDefinition =
    wordData.meanings?.[0]?.definitions?.[0]?.definition ||
    "No definition found."; // Get first definition
  let example =
    wordData.meanings?.[0]?.definitions?.[0]?.example ||
    "No example available."; // Get example

  // Update the UI with fetched data
  document.querySelector(".word p").innerText = wordData.word; // Display searched word
  document.querySelector(".word span").innerText = `${partOfSpeech} /${
    phonetics.text || "No phonetics"
  }/`; // Display part of speech & phonetics
  document.querySelector(".meaning span").innerText = firstDefinition; // Display meaning
  document.querySelector(".example span").innerText = example; // Display example usage

  // ✅ Pronunciation (Speaker Icon)
  if (phonetics.audio) {
    audio = new Audio(phonetics.audio); // Create new audio object
  } else {
    audio = null; // No pronunciation available
  }

  // ✅ Fix for Synonyms Extraction
  let synonymsList = [];

  wordData.meanings.forEach((meaning) => {
    meaning.definitions.forEach((def) => {
      if (def.synonyms && def.synonyms.length > 0) {
        synonymsList.push(...def.synonyms); // Add synonyms to the list
      }
    });
  });

  // Remove duplicates and limit to 5 synonyms
  let finalSynonyms = [...new Set(synonymsList)].slice(0, 5);

  // Clear previous synonyms before inserting new ones
  synonymsContainer.innerHTML = "";

  if (finalSynonyms.length > 0) {
    // If synonyms exist, add them to the list
    finalSynonyms.forEach((synonym) => {
      let tag = `<span onclick="search('${synonym}')">${synonym}</span>`;
      synonymsContainer.insertAdjacentHTML("beforeend", tag);
    });
  } else {
    // Show message if no synonyms are found
    synonymsContainer.innerHTML = "<span>No synonyms available.</span>";
  }
}

// Function to fetch word meaning from Dictionary API
function fetchApi(word) {
  infoText.style.color = "#87CEEB"; // Change text color to black
  infoText.innerHTML = `Searching for the meaning of <span>"${word}"</span>...`; // Show searching message

  // ✅ API URL (Fetching from Free Dictionary API)
  let url = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;

  // Fetch API response
  fetch(url)
    .then((res) => res.json()) // Convert response to JSON
    .then((result) => data(result, word)) // Pass API result to 'data' function
    .catch(() => {
      // Handle fetch errors (e.g., network issues)
      infoText.innerHTML = `Something went wrong. Please try again later.`;
    });
}

// Function to search for a clicked synonym
function search(word) {
  searchInput.value = word;
  fetchApi(word);
}

// Event listener for input field
searchInput.addEventListener("keyup", (e) => {
  // If 'Enter' is pressed and input is not empty
  if (e.key === "Enter" && e.target.value.trim()) {
    fetchApi(e.target.value.trim()); // Call API function with input word
  }
});

// Event listener for pronunciation (speaker icon)
volumeIcon.addEventListener("click", () => {
  if (audio) {
    audio.play();
  } else {
    alert("No pronunciation available for this word.");
  }
});

// Function to show voice popup with dynamic image
function showVoicePopup(message) {
  let popup = document.getElementById("voicePopup");
  let popupText = document.getElementById("voicePopupText");
  // let popupImage = document.getElementById("voicePopupImage");

  popupText.innerText = message;
  // popupImage.src = imageSrc;
  popup.classList.add("active"); // Show popup
}

// Function to hide voice popup smoothly
function hideVoicePopup() {
  let popup = document.getElementById("voicePopup");
  setTimeout(() => {
    popup.classList.remove("active");
  }); // Hide after 1.5 seconds
}

// 🎙️ Voice Recognition Feature
voiceButton.addEventListener("click", () => {
  let recognition = new (window.SpeechRecognition ||
    window.webkitSpeechRecognition)();
  recognition.lang = "en-US";

  // Show listening mic effect
  showVoicePopup(" 🎙️");

  recognition.onstart = function () {
    showVoicePopup("🎙️");
  };

  recognition.onspeechend = function () {
    showVoicePopup(" Processing...");
    recognition.stop();
  };
  recognition.onerror = function (event) {
    showVoicePopup("Speech recognition error:", event.error);
  };

  recognition.onresult = function (event) {
    let transcript = event.results[0][0].transcript;
    searchInput.value = transcript;
    fetchApi(transcript);

    // Show checkmark when recognized
    showVoicePopup(`✅ "${transcript}"`);
    hideVoicePopup(); // Hide after delay
  };

  recognition.start();
});
