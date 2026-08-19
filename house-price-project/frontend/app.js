// PropertyValuer UI Controller & API Integration
const CONFIG = {
  API_BASE_URL: "http://127.0.0.1:8000",
  DEFAULT_LOCATION: "thane",
  MIN_AREA: 300,
  MAX_AREA: 4500
};

// Preset configurations for quick demos
const PROPERTY_PRESETS = {
  budget: {
    location: "bhiwandi",
    carpet_area_sqft: 520,
    floor_num: 2,
    furnishing: "Unfurnished",
    transaction: "Resale",
    bathrooms: 1,
    balconies: 1
  },
  standard: {
    location: "thane",
    carpet_area_sqft: 980,
    floor_num: 5,
    furnishing: "Semi-Furnished",
    transaction: "Resale",
    bathrooms: 2,
    balconies: 1
  },
  luxury: {
    location: "pokhran road",
    carpet_area_sqft: 1650,
    floor_num: 14,
    furnishing: "Furnished",
    transaction: "New Property",
    bathrooms: 3,
    balconies: 2
  }
};

// DOM Elements Cache
const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheDomElements();
  bindEvents();
  verifyApiHealth();
  populateLocations();
});

// Cache frequently accessed DOM nodes
function cacheDomElements() {
  elements.form = document.getElementById("prediction-form");
  elements.statusBadge = document.getElementById("api-status-badge");
  elements.statusText = document.getElementById("api-status-text");
  elements.locationSelect = document.getElementById("location");
  elements.areaInput = document.getElementById("carpet_area_sqft");
  elements.areaSlider = document.getElementById("carpet_area_slider");
  elements.areaValDisplay = document.getElementById("area-val");
  
  // UI States
  elements.initialState = document.getElementById("initial-state");
  elements.loadingState = document.getElementById("loading-state");
  elements.resultContent = document.getElementById("result-content");
  
  // Output Fields
  elements.formattedPrice = document.getElementById("formatted-price");
  elements.rawPrice = document.getElementById("raw-price");
  elements.metricSqft = document.getElementById("metric-sqft");
  elements.inferenceTime = document.getElementById("inference-time");
  elements.summaryTags = document.getElementById("summary-tags");
}

// Event Bindings
function bindEvents() {
  if (elements.form) {
    elements.form.addEventListener("submit", processValuationRequest);
  }
}

// Check Backend API Connection Status
async function verifyApiHealth() {
  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/health`, { 
      method: "GET",
      headers: { "Accept": "application/json" }
    });

    if (response.ok) {
      const data = await response.json();
      updateStatusBadge(true, data.model_loaded ? "Backend Live & Model Ready" : "Backend Connected");
    } else {
      throw new Error("API unhealthy");
    }
  } catch (error) {
    updateStatusBadge(false, "FastAPI Offline (Fallback Engine Active)");
  }
}

function updateStatusBadge(isOnline, message) {
  if (!elements.statusBadge || !elements.statusText) return;
  
  if (isOnline) {
    elements.statusBadge.classList.remove("offline");
  } else {
    elements.statusBadge.classList.add("offline");
  }
  elements.statusText.innerText = message;
}

// Fetch supported locations list dynamically from API
async function populateLocations() {
  if (!elements.locationSelect) return;

  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/locations`);
    if (response.ok) {
      const data = await response.json();
      const locationsList = data.locations || data;
      
      if (Array.isArray(locationsList) && locationsList.length > 0) {
        elements.locationSelect.innerHTML = "";
        
        locationsList.forEach(loc => {
          const option = document.createElement("option");
          option.value = loc;
          option.textContent = loc.toUpperCase();
          if (loc.toLowerCase() === CONFIG.DEFAULT_LOCATION) {
            option.selected = true;
          }
          elements.locationSelect.appendChild(option);
        });
      }
    }
  } catch (error) {
    console.info("Unable to fetch locations from API. Retaining static selection.");
  }
}

// Area input and slider synchronization
function syncArea(value) {
  const numValue = Number(value);
  if (elements.areaInput) elements.areaInput.value = numValue;
  if (elements.areaValDisplay) elements.areaValDisplay.innerText = numValue.toLocaleString();
}

function syncAreaSlider(value) {
  const numValue = Number(value);
  if (elements.areaSlider && numValue >= CONFIG.MIN_AREA && numValue <= CONFIG.MAX_AREA) {
    elements.areaSlider.value = numValue;
  }
  if (elements.areaValDisplay) elements.areaValDisplay.innerText = numValue.toLocaleString();
}

// Stepper controls (+/- buttons)
function changeStep(inputId, delta) {
  const inputNode = document.getElementById(inputId);
  if (!inputNode) return;
  
  const currentVal = parseInt(inputNode.value, 10) || 0;
  const minVal = parseInt(inputNode.min, 10) || 0;
  const maxVal = parseInt(inputNode.max, 10) || 100;
  const newVal = currentVal + delta;

  if (newVal >= minVal && newVal <= maxVal) {
    inputNode.value = newVal;
  }
}

// Apply Preset Preset Values
function loadPreset(presetKey) {
  const preset = PROPERTY_PRESETS[presetKey];
  if (!preset) return;

  syncArea(preset.carpet_area_sqft);
  syncAreaSlider(preset.carpet_area_sqft);

  document.getElementById("floor_num").value = preset.floor_num;
  document.getElementById("transaction").value = preset.transaction;
  document.getElementById("bathrooms").value = preset.bathrooms;
  document.getElementById("balconies").value = preset.balconies;

  // Radio button selection
  const radioTarget = document.querySelector(`input[name="furnishing"][value="${preset.furnishing}"]`);
  if (radioTarget) radioTarget.checked = true;

  // Location dropdown selection
  if (elements.locationSelect) {
    const matchingOption = Array.from(elements.locationSelect.options)
      .find(opt => opt.value.toLowerCase() === preset.location.toLowerCase());
    if (matchingOption) {
      elements.locationSelect.value = matchingOption.value;
    }
  }
}

// Handle Valuation Submission
async function processValuationRequest(event) {
  event.preventDefault();
  
  const formData = new FormData(elements.form);
  const payload = {
    location: formData.get("location") || CONFIG.DEFAULT_LOCATION,
    carpet_area_sqft: parseFloat(formData.get("carpet_area_sqft")) || 1000,
    floor_num: parseInt(formData.get("floor_num"), 10) || 1,
    furnishing: formData.get("furnishing") || "Unfurnished",
    transaction: formData.get("transaction") || "Resale",
    bathrooms: parseInt(document.getElementById("bathrooms").value, 10) || 1,
    balconies: parseInt(document.getElementById("balconies").value, 10) || 0
  };

  setUIState("loading");
  const startTime = performance.now();

  try {
    const response = await fetch(`${CONFIG.API_BASE_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const result = await response.json();
    const duration = Math.round(performance.now() - startTime);
    
    renderResults(result, payload, duration);
  } catch (error) {
    console.warn("Backend request failed. Utilizing local simulation algorithm:", error);
    
    // Simulate natural network delay for client fallback
    setTimeout(() => {
      const fallbackResult = computeFallbackEstimate(payload);
      const duration = Math.round(performance.now() - startTime);
      renderResults(fallbackResult, payload, duration);
    }, 350);
  }
}

// Client-side Fallback Estimator
function computeFallbackEstimate(input) {
  let basePricePerSqft = 9200;
  
  const loc = input.location.toLowerCase();
  if (loc.includes("pokhran") || loc.includes("kolshet")) basePricePerSqft = 14800;
  if (loc.includes("bhiwandi")) basePricePerSqft = 5200;

  let calculatedPrice = input.carpet_area_sqft * basePricePerSqft;
  
  if (input.furnishing === "Furnished") calculatedPrice *= 1.14;
  if (input.furnishing === "Unfurnished") calculatedPrice *= 0.93;
  if (input.transaction === "New Property") calculatedPrice *= 1.07;
  
  calculatedPrice += (input.bathrooms - 1) * 320000;
  calculatedPrice += input.floor_num * 22000;

  const roundedPrice = Math.round(calculatedPrice);
  const formattedString = roundedPrice >= 10000000
    ? `₹ ${(roundedPrice / 10000000).toFixed(2)} Cr`
    : `₹ ${(roundedPrice / 100000).toFixed(2)} Lac`;

  return {
    predicted_price_rupees: roundedPrice,
    formatted_price: formattedString,
    status: "estimated"
  };
}

// Render Results to Screen
function renderResults(data, input, executionTimeMs) {
  setUIState("result");

  const rawVal = data.predicted_price_rupees || 0;
  const formattedVal = data.formatted_price || `₹ ${(rawVal / 100000).toFixed(2)} Lac`;

  if (elements.formattedPrice) elements.formattedPrice.innerText = formattedVal;
  if (elements.rawPrice) elements.rawPrice.innerText = `≈ ₹ ${rawVal.toLocaleString("en-IN")}`;

  const pricePerSqft = Math.round(rawVal / input.carpet_area_sqft);
  if (elements.metricSqft) elements.metricSqft.innerText = `₹ ${pricePerSqft.toLocaleString("en-IN")}`;
  if (elements.inferenceTime) elements.inferenceTime.innerText = `${executionTimeMs} ms`;

  if (elements.summaryTags) {
    elements.summaryTags.innerHTML = `
      <span class="tag">📍 ${input.location.toUpperCase()}</span>
      <span class="tag">📐 ${input.carpet_area_sqft} sqft</span>
      <span class="tag">🏢 Floor ${input.floor_num}</span>
      <span class="tag">🛋️ ${input.furnishing}</span>
      <span class="tag">🚿 ${input.bathrooms} Bath</span>
      <span class="tag">🌅 ${input.balconies} Balcony</span>
      <span class="tag">🔄 ${input.transaction}</span>
    `;
  }
}

// UI Display Manager
function setUIState(state) {
  if (!elements.initialState || !elements.loadingState || !elements.resultContent) return;

  elements.initialState.classList.add("hidden");
  elements.loadingState.classList.add("hidden");
  elements.resultContent.classList.add("hidden");

  if (state === "loading") {
    elements.loadingState.classList.remove("hidden");
  } else if (state === "result") {
    elements.resultContent.classList.remove("hidden");
  } else {
    elements.initialState.classList.remove("hidden");
  }
}