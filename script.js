// ── PAGE ROUTING ──────────────────────────────
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(page + '-page').classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'spots') initMap();
}

// ── QUIZ DATA ─────────────────────────────────
const quizSteps = [
  {
    question: 'How are you feeling?',
    hint: 'Pick a mood or vibe.',
    type: 'single',
    key: 'mood',
    options: [
      'Cozy & Comforting', 'Bright & Energized', 'A Little Down',
      'Treating Myself', 'Stressed Out', 'Romantic',
      'Rough Morning', 'Need to Focus', 'Feeling Adventurous', 'Zero Effort'
    ]
  },
  {
    question: 'What are you after?',
    hint: 'Pick the moment.',
    type: 'single',
    key: 'meal',
    options: [
      'Breakfast', 'Brunch', 'Lunch', 'Dinner',
      'Quick Snack', 'Dessert', 'Something to Drink', 'Surprise Me'
    ]
  },
  {
    question: 'Any dietary needs?',
    hint: "We'll strictly follow these.",
    type: 'multi',
    key: 'diet',
    options: [
      'No Restrictions', 'Vegetarian', 'Vegan', 'Pescatarian',
      'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Low Carb', 'High Protein'
    ],
    exclusive: 'No Restrictions',
    defaultSelected: ['No Restrictions']
  },
  {
    question: 'What sounds good?',
    hint: 'Select cuisines you\'re craving.',
    type: 'multi',
    key: 'cuisine',
    options: [
      'Italian', 'Japanese', 'Mexican', 'Thai',
      'Indian', 'Mediterranean', 'French', 'Korean',
      'American Comfort', 'Middle Eastern', 'Chinese', 'Vietnamese'
    ]
  },
  {
    question: 'How much time do you have?',
    hint: 'Be honest.',
    type: 'single',
    key: 'time',
    options: [
      'Under 15 min', 'About 30 min', 'About an hour', 'All the time in the world'
    ]
  },
  {
    question: 'Cook or go out?',
    hint: 'Your call, no judgment.',
    type: 'single',
    key: 'cookOrOut',
    options: ['Cook at Home', 'Order In', 'Go Out', 'Either works!']
  }
];

// ── QUIZ STATE ────────────────────────────────
let currentStep = 0;
let answers = {};
let stepSelections = {};

function startQuiz() {
  currentStep = 0;
  answers = {};
  stepSelections = {};
  stepSelections[2] = ['No Restrictions']; // default diet
  renderStep();
}

function renderStep() {
  const step = quizSteps[currentStep];

  // Counter
  document.getElementById('step-num').textContent = String(currentStep + 1).padStart(2, '0');

  // Progress bar
  document.querySelectorAll('.qbar-seg').forEach((seg, i) => {
    seg.classList.toggle('filled', i <= currentStep);
  });

  // Selections for this step
  if (!stepSelections[currentStep]) {
    stepSelections[currentStep] = step.defaultSelected ? [...step.defaultSelected] : [];
  }
  const selected = stepSelections[currentStep];

  // Render chips
  const chipsHtml = step.options.map(opt => `
    <div class="chip${selected.includes(opt) ? ' selected' : ''}"
         onclick="toggleChip(this, '${opt.replace(/'/g, "\\'")}', ${currentStep})">
      ${opt}
    </div>
  `).join('');

  document.getElementById('quiz-body').innerHTML = `
    <h2 class="step-question">${step.question}</h2>
    <p class="step-hint">${step.hint}</p>
    <div class="chips">${chipsHtml}</div>
  `;

  // Back button visibility
  const backBtn = document.getElementById('btn-back');
  backBtn.style.visibility = currentStep === 0 ? 'hidden' : 'visible';

  // Next label
  document.getElementById('btn-next').textContent =
    currentStep === quizSteps.length - 1 ? 'See My Meal ✨' : 'Next →';
}

function toggleChip(el, value, stepIdx) {
  const step = quizSteps[stepIdx];
  let selected = stepSelections[stepIdx] || [];

  if (step.type === 'single') {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    stepSelections[stepIdx] = [value];
    return;
  }

  // Multi-select
  if (step.exclusive && value === step.exclusive) {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    stepSelections[stepIdx] = [value];
    return;
  }

  // Remove exclusive if another is picked
  if (step.exclusive && selected.includes(step.exclusive)) {
    document.querySelectorAll('.chip').forEach(c => {
      if (c.textContent.trim() === step.exclusive) c.classList.remove('selected');
    });
    selected = selected.filter(s => s !== step.exclusive);
  }

  if (el.classList.contains('selected')) {
    el.classList.remove('selected');
    stepSelections[stepIdx] = selected.filter(s => s !== value);
  } else {
    el.classList.add('selected');
    stepSelections[stepIdx] = [...selected, value];
  }
}

function quizNext() {
  const selected = stepSelections[currentStep] || [];
  if (selected.length === 0) {
    const chips = document.querySelector('.chips');
    chips.style.animation = 'none';
    requestAnimationFrame(() => {
      chips.style.animation = 'shake 0.4s ease';
    });
    return;
  }

  answers[quizSteps[currentStep].key] = selected;

  if (currentStep === quizSteps.length - 1) {
    showResults();
  } else {
    currentStep++;
    renderStep();
  }
}

function quizBack() {
  if (currentStep > 0) {
    currentStep--;
    renderStep();
  }
}

// ── MEAL DATABASE ─────────────────────────────
const meals = [
  { emoji: '🍝', name: 'Roasted Tomato Pasta',      tag: 'Italian',        desc: 'Sun-ripened tomatoes, garlic, basil, parmesan. The hug you needed.',          time: '25 min', moods: ['Cozy & Comforting', 'A Little Down', 'Rough Morning', 'Zero Effort'] },
  { emoji: '🍜', name: 'Spicy Miso Ramen',           tag: 'Japanese',       desc: 'Rich broth, soft egg, springy noodles, crispy shallots.',                     time: '30 min', moods: ['Cozy & Comforting', 'Stressed Out', 'A Little Down'] },
  { emoji: '🥗', name: 'Bright Mango Salad',         tag: 'Thai',           desc: 'Green mango, lime, chili, toasted peanuts. Light and electric.',              time: '15 min', moods: ['Bright & Energized', 'Need to Focus', 'Feeling Adventurous'] },
  { emoji: '🍛', name: 'Golden Lentil Dal',          tag: 'Indian',         desc: 'Turmeric, coconut milk, red lentils. Deeply, warmly nourishing.',             time: '40 min', moods: ['Cozy & Comforting', 'A Little Down', 'Treating Myself'] },
  { emoji: '🌮', name: 'Crispy Fish Tacos',          tag: 'Mexican',        desc: 'Battered cod, chipotle crema, pickled purple slaw.',                          time: '25 min', moods: ['Feeling Adventurous', 'Bright & Energized', 'Treating Myself'] },
  { emoji: '🍱', name: 'Salmon Bento Bowl',          tag: 'Japanese',       desc: 'Teriyaki glaze, jasmine rice, pickled veg, edamame, sesame.',                 time: '30 min', moods: ['Bright & Energized', 'Need to Focus', 'Treating Myself'] },
  { emoji: '🫕', name: 'Shakshuka',                  tag: 'Middle Eastern', desc: 'Eggs poached in smoky tomato sauce with white feta and crusty bread.',        time: '20 min', moods: ['Romantic', 'Treating Myself', 'Rough Morning'] },
  { emoji: '🍰', name: 'Brown Butter Crêpes',        tag: 'French',         desc: 'Paper-thin crêpes, lemon curd, whipped cream, powdered sugar.',              time: '25 min', moods: ['Romantic', 'Treating Myself', 'Feeling Adventurous'] },
  { emoji: '🫙', name: 'Overnight Oat Jar',          tag: 'Healthy',        desc: 'Oats, chia seeds, almond milk, berries. Built the night before.',             time: '5 min',  moods: ['Zero Effort', 'Rough Morning', 'Need to Focus'] },
  { emoji: '🍲', name: 'Korean Army Stew',           tag: 'Korean',         desc: 'Kimchi, ramen noodles, tofu, spam in a fiery broth. Ultimate comfort.',       time: '30 min', moods: ['Stressed Out', 'Cozy & Comforting', 'Rough Morning'] },
  { emoji: '🥞', name: 'Fluffy Ricotta Pancakes',    tag: 'American Comfort', desc: 'Cloud-like ricotta pancakes, warm maple syrup, fresh berries.',             time: '20 min', moods: ['Treating Myself', 'Romantic', 'Cozy & Comforting'] },
  { emoji: '🥙', name: 'Halloumi Wrap',              tag: 'Mediterranean',  desc: 'Grilled halloumi, hummus, roasted peppers, sun-dried tomatoes.',              time: '15 min', moods: ['Bright & Energized', 'Zero Effort', 'Need to Focus'] },
  { emoji: '🧆', name: 'Crispy Falafel Bowl',        tag: 'Mediterranean',  desc: 'Herb falafel on tahini, cucumber, warm pita, sumac onions.',                  time: '30 min', moods: ['Bright & Energized', 'Feeling Adventurous', 'Treating Myself'] },
  { emoji: '🍛', name: 'Green Chicken Curry',        tag: 'Thai',           desc: 'Coconut, lemongrass, kaffir lime leaf, jasmine rice.',                        time: '35 min', moods: ['Cozy & Comforting', 'Feeling Adventurous', 'Treating Myself'] },
  { emoji: '🍣', name: 'Avocado Tuna Poke Bowl',     tag: 'Japanese',       desc: 'Ahi tuna, sesame oil, sriracha, avocado, pickled ginger.',                    time: '15 min', moods: ['Bright & Energized', 'Treating Myself', 'Feeling Adventurous'] },
  { emoji: '🥘', name: 'Butternut Squash Risotto',   tag: 'Italian',        desc: 'Creamy arborio, roasted squash, sage, parmesan. Pure autumn warmth.',         time: '45 min', moods: ['Romantic', 'Cozy & Comforting', 'Treating Myself'] },
  { emoji: '🌯', name: 'Spicy Chorizo Burrito Bowl', tag: 'Mexican',        desc: 'Charred corn, black beans, guac, lime crema, crispy chorizo.',                time: '25 min', moods: ['Stressed Out', 'Feeling Adventurous', 'Zero Effort'] },
  { emoji: '🍵', name: 'Matcha Chia Pudding',        tag: 'Japanese',       desc: 'Ceremonial matcha, chia, oat milk, honey, toasted coconut flakes.',           time: '10 min', moods: ['Need to Focus', 'Bright & Energized', 'Zero Effort'] },
];

function showResults() {
  const mood    = answers.mood?.[0];
  const cuisines = answers.cuisine || [];

  let scored = meals.map(m => {
    let score = 0;
    if (mood && m.moods.includes(mood)) score += 3;
    if (cuisines.length && cuisines.some(c => m.tag.toLowerCase().includes(c.toLowerCase()))) score += 2;
    score += Math.random() * 0.8;
    return { ...m, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3);

  document.getElementById('results-grid').innerHTML = top.map(m => `
    <div class="result-card">
      <div class="result-emoji">${m.emoji}</div>
      <div class="result-info">
        <div class="result-tag">${m.tag}</div>
        <div class="result-name">${m.name}</div>
        <div class="result-desc">${m.desc}</div>
        <div class="result-meta">⏱ ${m.time}</div>
      </div>
    </div>
  `).join('');

  showPage('results');
}

// ── SPOTS / MAP ───────────────────────────────
const restaurants = [
  { name: 'Marisol Trattoria',     cuisine: 'Italian',        price: '$$$',  rating: 4.7, desc: 'Handmade pasta and natural wine in a cozy corner spot.',               emoji: '🍝', lat: 40.7308, lng: -73.9975 },
  { name: 'Sakura Omakase',        cuisine: 'Japanese',       price: '$$$$', rating: 4.9, desc: 'Exquisite 12-course omakase. Reserve weeks ahead.',                    emoji: '🍱', lat: 40.7350, lng: -73.9930 },
  { name: 'La Petite Brasserie',   cuisine: 'French',         price: '$$$',  rating: 4.5, desc: 'Parisian brunch vibes with a flawless croque madame.',                 emoji: '🥐', lat: 40.7280, lng: -74.0005 },
  { name: 'Spice Garden',          cuisine: 'Indian',         price: '$$',   rating: 4.6, desc: 'Family recipes from Rajasthan — bold, aromatic, warming.',             emoji: '🍛', lat: 40.7330, lng: -73.9960 },
  { name: 'The Green Bowl',        cuisine: 'Mediterranean',  price: '$$',   rating: 4.4, desc: 'Vegan-friendly mezze, vibrant grain bowls, and cold press juices.',    emoji: '🥗', lat: 40.7295, lng: -73.9940 },
  { name: 'Seoul Kitchen',         cuisine: 'Korean',         price: '$$',   rating: 4.8, desc: 'Late-night Korean comfort — the kimchi jjigae will hit your soul.',    emoji: '🍲', lat: 40.7360, lng: -73.9980 },
  { name: 'Casa Taqueria',         cuisine: 'Mexican',        price: '$',    rating: 4.5, desc: 'Street-style tacos and micheladas until midnight.',                    emoji: '🌮', lat: 40.7265, lng: -73.9990 },
  { name: 'Café Levant',           cuisine: 'Middle Eastern', price: '$$',   rating: 4.7, desc: 'Shakshuka, fattoush, lamb flatbread — the best tahini in the city.',   emoji: '🫕', lat: 40.7315, lng: -74.0020 },
];

let mapInitialized = false;

function initMap() {
  if (mapInitialized) return;
  mapInitialized = true;

  const map = L.map('map').setView([40.7315, -73.9975], 14);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  const icon = L.divIcon({
    html: `<div style="
      width:20px;height:20px;
      background:#C0705A;
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    className: ''
  });

  restaurants.forEach(r => {
    L.marker([r.lat, r.lng], { icon })
      .addTo(map)
      .bindPopup(`<strong>${r.name}</strong><br>${r.cuisine} · ${r.price}`);
  });

  document.getElementById('restaurant-list').innerHTML = restaurants.map(r => `
    <div class="restaurant-card">
      <div class="rest-icon">${r.emoji}</div>
      <div class="rest-info">
        <div class="rest-header">
          <div class="rest-name">${r.name}</div>
          <div class="rest-rating"><span class="rest-star">★</span> ${r.rating}</div>
        </div>
        <div class="rest-meta">${r.cuisine} · ${r.price}</div>
        <div class="rest-desc">${r.desc}</div>
      </div>
    </div>
  `).join('');
}

// ── INIT ──────────────────────────────────────
startQuiz();
