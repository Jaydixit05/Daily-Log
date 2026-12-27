(() => {
  'use strict';

  const STORAGE_KEY = 'dailylog_state_v1';
  const CLOUD_CFG_KEY = 'dailylog_cloud_cfg_v1';
  const GUEST_MODE_KEY = 'dailylog_guest_mode_v1';
  // Optional: paste your Supabase project URL & public anon/publishable key here before deploying to GitHub Pages
  const DEFAULT_SUPABASE_URL = 'https://ouvoghcsddshvioxcdzc.supabase.co';
  const DEFAULT_SUPABASE_KEY = 'sb_publishable_H3H0a2CpEChFZZ4FOpPOSQ_OwDEUsS3';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 42; // 263.89

  // Comprehensive protein sources catalog (tagged by diet: veg | egg | nonveg, cat: high | dairy | indian | nuts)
  const FOOD_DB = [
    // High Protein (Non-Veg)
    { name: 'Cooked chicken breast', unit: 'g', perUnit: 0.31, defaultQty: 200, diet: 'nonveg', cat: 'high', hint: '~31g / 100g' },
    { name: 'Raw chicken breast', unit: 'g', perUnit: 0.225, defaultQty: 200, diet: 'nonveg', cat: 'high', hint: '~22.5g / 100g' },
    { name: 'Chicken thigh (cooked)', unit: 'g', perUnit: 0.26, defaultQty: 150, diet: 'nonveg', cat: 'high', hint: '~26g / 100g' },
    { name: 'Fish fillet (cooked)', unit: 'g', perUnit: 0.22, defaultQty: 150, diet: 'nonveg', cat: 'high', hint: '~22g / 100g' },
    { name: 'Salmon (cooked)', unit: 'g', perUnit: 0.25, defaultQty: 150, diet: 'nonveg', cat: 'high', hint: '~25g / 100g' },
    { name: 'Prawns (cooked)', unit: 'g', perUnit: 0.24, defaultQty: 150, diet: 'nonveg', cat: 'high', hint: '~24g / 100g' },
    { name: 'Tuna (canned in water)', unit: 'g', perUnit: 0.26, defaultQty: 100, diet: 'nonveg', cat: 'high', hint: '~26g / 100g' },
    { name: 'Mutton (lean cooked)', unit: 'g', perUnit: 0.25, defaultQty: 120, diet: 'nonveg', cat: 'high', hint: '~25g / 100g' },
    // Eggs
    { name: 'Boiled eggs', unit: 'eggs', perUnit: 6.2, defaultQty: 5, diet: 'egg', cat: 'high', hint: '~6.2g / egg' },
    { name: 'Egg whites (boiled)', unit: 'eggs', perUnit: 3.6, defaultQty: 4, diet: 'egg', cat: 'high', hint: '~3.6g / white' },
    { name: 'Omelette (whole eggs)', unit: 'eggs', perUnit: 6.2, defaultQty: 3, diet: 'egg', cat: 'indian', hint: '~6.2g / egg' },
    // High Protein (Veg)
    { name: 'Soya chunks (dry)', unit: 'g', perUnit: 0.52, defaultQty: 50, diet: 'veg', cat: 'high', hint: '~52g / 100g' },
    { name: 'Paneer', unit: 'g', perUnit: 0.18, defaultQty: 100, diet: 'veg', cat: 'high', hint: '~18g / 100g' },
    { name: 'Low-fat paneer', unit: 'g', perUnit: 0.21, defaultQty: 100, diet: 'veg', cat: 'high', hint: '~21g / 100g' },
    { name: 'Tofu', unit: 'g', perUnit: 0.12, defaultQty: 150, diet: 'veg', cat: 'high', hint: '~12g / 100g' },
    { name: 'Tempeh', unit: 'g', perUnit: 0.19, defaultQty: 100, diet: 'veg', cat: 'high', hint: '~19g / 100g' },
    // Dairy & Shakes (Veg)
    { name: 'Whey protein', unit: 'scoop', perUnit: 24, defaultQty: 1, diet: 'veg', cat: 'dairy', hint: '~24g / scoop' },
    { name: 'Plant / Pea protein', unit: 'scoop', perUnit: 24, defaultQty: 1, diet: 'veg', cat: 'dairy', hint: '~24g / scoop' },
    { name: 'Greek yogurt', unit: 'g', perUnit: 0.1, defaultQty: 150, diet: 'veg', cat: 'dairy', hint: '~10g / 100g' },
    { name: 'Curd / Dahi', unit: 'g', perUnit: 0.04, defaultQty: 200, diet: 'veg', cat: 'dairy', hint: '~4g / 100g' },
    { name: 'Milk (toned)', unit: 'cup', perUnit: 8, defaultQty: 1, diet: 'veg', cat: 'dairy', hint: '~8g / cup (240ml)' },
    { name: 'Buttermilk (Chaas)', unit: 'cup', perUnit: 4, defaultQty: 1, diet: 'veg', cat: 'dairy', hint: '~4g / glass' },
    { name: 'Cheese slice / cube', unit: 'piece', perUnit: 5, defaultQty: 1, diet: 'veg', cat: 'dairy', hint: '~5g / slice' },
    // Indian Meals & Legumes (Veg)
    { name: 'Dal / Lentils (cooked)', unit: 'bowl', perUnit: 12, defaultQty: 1, diet: 'veg', cat: 'indian', hint: '~12g / bowl' },
    { name: 'Moong dal (cooked)', unit: 'bowl', perUnit: 13, defaultQty: 1, diet: 'veg', cat: 'indian', hint: '~13g / bowl' },
    { name: 'Chole / Chickpeas (cooked)', unit: 'g', perUnit: 0.09, defaultQty: 150, diet: 'veg', cat: 'indian', hint: '~9g / 100g' },
    { name: 'Rajma (cooked)', unit: 'g', perUnit: 0.087, defaultQty: 150, diet: 'veg', cat: 'indian', hint: '~8.7g / 100g' },
    { name: 'Sprouts (moong)', unit: 'g', perUnit: 0.07, defaultQty: 100, diet: 'veg', cat: 'indian', hint: '~7g / 100g' },
    { name: 'Besan chilla', unit: 'piece', perUnit: 7, defaultQty: 2, diet: 'veg', cat: 'indian', hint: '~7g / chilla' },
    { name: 'Roasted chana (sattu)', unit: 'g', perUnit: 0.2, defaultQty: 50, diet: 'veg', cat: 'indian', hint: '~20g / 100g' },
    { name: 'Roti / Chapati', unit: 'piece', perUnit: 3, defaultQty: 2, diet: 'veg', cat: 'indian', hint: '~3g / roti' },
    { name: 'Idli', unit: 'piece', perUnit: 2.5, defaultQty: 3, diet: 'veg', cat: 'indian', hint: '~2.5g / idli' },
    { name: 'Oats (dry)', unit: 'g', perUnit: 0.13, defaultQty: 60, diet: 'veg', cat: 'indian', hint: '~13g / 100g' },
    { name: 'Quinoa (cooked)', unit: 'g', perUnit: 0.044, defaultQty: 150, diet: 'veg', cat: 'indian', hint: '~4.4g / 100g' },
    { name: 'Rice (cooked)', unit: 'g', perUnit: 0.027, defaultQty: 150, diet: 'veg', cat: 'indian', hint: '~2.7g / 100g' },
    // Nuts & Seeds (Veg)
    { name: 'Peanuts (roasted)', unit: 'g', perUnit: 0.26, defaultQty: 30, diet: 'veg', cat: 'nuts', hint: '~26g / 100g' },
    { name: 'Peanut butter', unit: 'serving', perUnit: 8, defaultQty: 1, diet: 'veg', cat: 'nuts', hint: '~8g / 2 tbsp' },
    { name: 'Almonds', unit: 'g', perUnit: 0.21, defaultQty: 30, diet: 'veg', cat: 'nuts', hint: '~21g / 100g' },
    { name: 'Pumpkin seeds', unit: 'g', perUnit: 0.3, defaultQty: 20, diet: 'veg', cat: 'nuts', hint: '~30g / 100g' },
    { name: 'Chia seeds', unit: 'g', perUnit: 0.17, defaultQty: 20, diet: 'veg', cat: 'nuts', hint: '~17g / 100g' }
  ];

  function isFoodAllowed(item, diet = state.settings.diet || 'nonveg') {
    if (!item || !item.diet) return true;
    if (diet === 'veg') return item.diet === 'veg';
    if (diet === 'egg') return item.diet === 'veg' || item.diet === 'egg';
    return true;
  }

  function isPresetAllowed(preset, diet = state.settings.diet || 'nonveg') {
    if (diet === 'nonveg') return true;
    const lower = (preset.name || '').toLowerCase();
    const match = FOOD_DB.find((f) => f.name.toLowerCase() === lower);
    if (match) return isFoodAllowed(match, diet);
    if (diet === 'veg' && /(chicken|fish|mutton|prawn|tuna|salmon|meat|egg|omelette)/.test(lower)) return false;
    if (diet === 'egg' && /(chicken|fish|mutton|prawn|tuna|salmon|meat)/.test(lower)) return false;
    return true;
  }

  // Utility helpers
  const pad = (n) => String(n).padStart(2, '0');

  function getLocalDateStr(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function shiftDateStr(dateStr, deltaDays) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    return getLocalDateStr(dt);
  }

  function formatDisplayDate(dateStr) {
    const today = getLocalDateStr();
    if (dateStr === today) return 'Today';
    if (dateStr === shiftDateStr(today, -1)) return 'Yesterday';
    if (dateStr === shiftDateStr(today, 1)) return 'Tomorrow';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: dt.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined });
  }

  function formatShortDay(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { weekday: 'short' });
  }

  function formatTimeNow() {
    const now = new Date();
    return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }

  function formatTime12h(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${pad(m)} ${suffix}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function round1(num) {
    return Math.round(Number(num) * 10) / 10;
  }

  function fmtGrams(num) {
    const v = round1(num);
    return `${Number.isInteger(v) ? v : v.toFixed(1)}g`;
  }

  function fmtMoney(amount) {
    const val = Number(amount) || 0;
    const sym = state.settings.currency || '₹';
    const hasDecimals = Math.abs(val - Math.round(val)) > 0.001;
    const formatted = val.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    });
    return `${sym}${formatted}`;
  }

  function fmtCompactMoney(amount) {
    const val = Number(amount) || 0;
    const sym = state.settings.currency || '₹';
    if (val >= 1000) {
      return `${sym}${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
    }
    return `${sym}${Math.round(val)}`;
  }

  function defaultState() {
    return {
      expenses: [],
      meals: [],
      notes: [],
      goals: [],
      water: {}, // { 'YYYY-MM-DD': ml }
      presets: [
        { id: 'preset-eggs', name: 'Boiled eggs', qty: 5, unit: 'eggs', protein: 31, slot: 'Breakfast', diet: 'egg' },
        { id: 'preset-chicken', name: 'Cooked chicken breast', qty: 200, unit: 'g', protein: 62, slot: 'Lunch', diet: 'nonveg' }
      ],
      reminders: [
        { id: 'rem-morning', time: '09:00', label: 'Morning protein — log breakfast meal', enabled: true },
        { id: 'rem-lunch', time: '13:30', label: 'Lunch protein — log main meal', enabled: true },
        { id: 'rem-evening', time: '21:00', label: 'Daily check-in — log meals, water & expenses', enabled: true }
      ],
      settings: {
        name: '',
        bodyWeightKg: 78,
        diet: 'nonveg', // 'veg' | 'egg' | 'nonveg'
        proteinGoal: 120,
        waterGoalMl: 3000,
        dailyBudget: '',
        currency: '₹',
        accent: 'emerald',
        onboardingDone: false,
        proteinGuideDismissed: false,
        theme: window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      },
      firedReminders: {}, // { 'YYYY-MM-DD': { 'remId': true } }
      dismissedReminders: {} // { 'YYYY-MM-DD': { 'remId': true } }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        meals: Array.isArray(parsed.meals) ? parsed.meals : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        water: parsed.water && typeof parsed.water === 'object' ? parsed.water : {},
        presets: Array.isArray(parsed.presets) ? parsed.presets : base.presets,
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : base.reminders,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        firedReminders: parsed.firedReminders && typeof parsed.firedReminders === 'object' ? parsed.firedReminders : {},
        dismissedReminders: parsed.dismissedReminders && typeof parsed.dismissedReminders === 'object' ? parsed.dismissedReminders : {}
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let activeView = 'dashboard';
  let activeDate = getLocalDateStr();
  let analysisMonth = activeDate.slice(0, 7); // 'YYYY-MM'
  let expRange = 'day';
  let expSearchQuery = '';
  let noteRange = 'all';
  let noteSearchQuery = '';
  let catalogCategory = 'all';
  let catalogSearchQuery = '';
  let toastTimer = null;
  let undoCallback = null;
  let currentDueReminder = null;

  function saveState(skipCloud = false) {
    try {
      state.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Could not save data — storage may be full.');
    }
    if (!skipCloud && typeof scheduleCloudPush === 'function') {
      scheduleCloudPush();
    }
  }

  // DOM helper
  const $ = (id) => document.getElementById(id);

  // Toast
  function showToast(message, onUndo = null) {
    const toast = $('toast');
    const msg = $('toastMessage');
    const undoBtn = $('toastUndoBtn');
    msg.textContent = message;
    undoCallback = onUndo;
    undoBtn.hidden = !onUndo;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      undoCallback = null;
    }, onUndo ? 5000 : 2800);
  }

  $('toastUndoBtn').addEventListener('click', () => {
    if (typeof undoCallback === 'function') {
      undoCallback();
      undoCallback = null;
    }
    $('toast').hidden = true;
  });

  // Theme & Accent Color
  const VALID_ACCENTS = ['emerald', 'ocean', 'sunset', 'violet'];
  const ACCENT_META = {
    emerald: '#059669',
    ocean: '#0284c7',
    sunset: '#ea580c',
    violet: '#7c3aed'
  };

  function applyTheme() {
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    const accent = VALID_ACCENTS.includes(state.settings.accent) ? state.settings.accent : 'emerald';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#090d16' : ACCENT_META[accent]);
    document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.accentPick === accent);
    });
    const desktopBtn = $('themeToggleDesktop');
    if (desktopBtn) {
      desktopBtn.querySelector('.theme-icon').textContent = theme === 'dark' ? '☀' : '☾';
      desktopBtn.querySelector('.theme-label').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    }
    const mobileBtn = $('themeToggleMobile');
    if (mobileBtn) mobileBtn.textContent = theme === 'dark' ? '☀' : '☾';
    if ($('setTheme')) $('setTheme').value = theme;
  }

  function setAccent(accent) {
    if (!VALID_ACCENTS.includes(accent)) return;
    state.settings.accent = accent;
    saveState();
    applyTheme();
  }

  document.querySelectorAll('[data-accent-pick]').forEach((btn) => {
    btn.addEventListener('click', () => setAccent(btn.dataset.accentPick));
  });

  function toggleTheme() {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  }

  // Navigation
  const VIEW_TITLES = {
    dashboard: 'Overview',
    expenses: 'Expenses',
    protein: 'Protein & Meals',
    notes: 'Notes',
    reminders: 'Reminders & Settings'
  };

  function switchView(view, focusId = null) {
    if (!VIEW_TITLES[view]) view = 'dashboard';
    activeView = view;
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
    document.querySelectorAll('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
    $('pageTitle').textContent = VIEW_TITLES[view];
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (focusId) {
      setTimeout(() => {
        const el = $(focusId);
        if (el) el.focus();
      }, 60);
    }
    renderAll();
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto, btn.dataset.focus || null));
  });

  // Date switcher
  function setActiveDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
    activeDate = dateStr;
    $('activeDateInput').value = activeDate;
    if (!$('expEditId').value) $('expDate').value = activeDate;
    if (!$('mealEditId').value) $('mealDate').value = activeDate;
    if (!$('noteEditId').value) $('noteDate').value = activeDate;
    renderAll();
  }

  $('activeDateInput').addEventListener('change', (e) => setActiveDate(e.target.value));
  $('prevDateBtn').addEventListener('click', () => setActiveDate(shiftDateStr(activeDate, -1)));
  $('nextDateBtn').addEventListener('click', () => setActiveDate(shiftDateStr(activeDate, 1)));
  $('todayBtn').addEventListener('click', () => setActiveDate(getLocalDateStr()));

  $('themeToggleDesktop').addEventListener('click', toggleTheme);
  $('themeToggleMobile').addEventListener('click', toggleTheme);

  // Food autocomplete (filtered strictly to user's diet preference)
  const UNIT_META = {
    g:       { label: 'Weight (grams)',    suffix: 'g',     placeholder: 'e.g., 200', chips: [50, 100, 150, 200, 250] },
    eggs:    { label: 'Number of eggs',    suffix: 'eggs',  placeholder: 'e.g., 5',   chips: [1, 2, 3, 4, 5, 6] },
    scoop:   { label: 'Number of scoops',  suffix: 'scoop', placeholder: 'e.g., 1',   chips: [0.5, 1, 1.5, 2] },
    bowl:    { label: 'Number of bowls',   suffix: 'bowl',  placeholder: 'e.g., 1',   chips: [0.5, 1, 2, 3] },
    cup:     { label: 'Number of cups',    suffix: 'cup',   placeholder: 'e.g., 1',   chips: [0.5, 1, 2] },
    piece:   { label: 'Number of pieces',  suffix: 'pcs',   placeholder: 'e.g., 2',   chips: [1, 2, 3, 4] },
    serving: { label: 'Servings',          suffix: 'srv',   placeholder: 'e.g., 1',   chips: [0.5, 1, 2] }
  };

  function updateQtyUI() {
    const unit = $('mealUnit').value || 'g';
    const meta = UNIT_META[unit] || UNIT_META.serving;
    const lbl = $('mealQtyLabel');
    const suf = $('mealQtySuffix');
    const inp = $('mealQty');
    const chipsEl = $('mealQtyChips');
    if (lbl) lbl.textContent = meta.label;
    if (suf) suf.textContent = meta.suffix;
    if (inp) inp.placeholder = meta.placeholder;
    if (chipsEl) {
      chipsEl.innerHTML = meta.chips.map((v) =>
        `<button class="qty-chip" data-qty-chip="${v}" type="button">${v}${unit === 'g' ? 'g' : ''}</button>`
      ).join('');
      chipsEl.querySelectorAll('[data-qty-chip]').forEach((b) => {
        b.addEventListener('click', () => {
          $('mealQty').value = b.dataset.qtyChip;
          updateAutoProtein(false);
        });
      });
    }
  }

  function populateFoodDatalist() {
    const dl = $('foodSuggestions');
    const diet = state.settings.diet || 'nonveg';
    const allowed = FOOD_DB.filter((f) => isFoodAllowed(f, diet));
    dl.innerHTML = allowed.map((f) => `<option value="${escapeHtml(f.name)}">${escapeHtml(f.hint)}</option>`).join('');
  }

  function findFoodMatch(name) {
    const clean = (name || '').trim().toLowerCase();
    if (!clean) return null;
    return FOOD_DB.find((f) => f.name.toLowerCase() === clean) || null;
  }

  function updateAutoProtein(forceQty = false) {
    const match = findFoodMatch($('mealName').value);
    const hint = $('foodAutoHint');
    if (!match) {
      updateQtyUI();
      hint.textContent = 'Pick a common food or type anything — protein is editable.';
      return;
    }
    if (forceQty) {
      $('mealQty').value = match.defaultQty;
      $('mealUnit').value = match.unit;
    }
    updateQtyUI();
    const qty = parseFloat($('mealQty').value);
    const unit = $('mealUnit').value;
    if (!Number.isNaN(qty) && qty > 0 && unit === match.unit) {
      const est = round1(qty * match.perUnit);
      $('mealProtein').value = est;
      hint.textContent = `${qty}${unit === 'g' ? 'g' : ` ${unit}`} × ${round1(match.perUnit * (unit === 'g' ? 100 : 1))}g${unit === 'g' ? '/100g' : `/${unit}`} ≈ ${est}g protein.`;
    } else {
      hint.textContent = `Reference: ${match.hint}. Enter exact grams manually.`;
    }
  }

  $('mealName').addEventListener('input', () => updateAutoProtein(true));
  $('mealQty').addEventListener('input', () => updateAutoProtein(false));
  $('mealUnit').addEventListener('change', () => updateAutoProtein(false));

  // Water Intake Tracker
  function fmtLiters(ml) {
    const val = (Number(ml) || 0) / 1000;
    return `${val % 1 === 0 ? val.toFixed(1) : val.toFixed(2)} L`;
  }

  function addWater(deltaMl) {
    if (!state.water || typeof state.water !== 'object') state.water = {};
    const cur = Number(state.water[activeDate]) || 0;
    const next = Math.max(0, Math.min(15000, cur + deltaMl));
    state.water[activeDate] = next;
    saveState();
    renderWater();
    renderDashboard();
    showToast(deltaMl > 0 ? `💧 Added ${deltaMl >= 1000 ? `${deltaMl / 1000}L` : `${deltaMl}ml`} water` : `Removed ${Math.abs(deltaMl)}ml water`);
  }

  document.querySelectorAll('[data-add-water]').forEach((btn) => {
    btn.addEventListener('click', () => addWater(Number(btn.dataset.addWater) || 0));
  });

  function renderWater() {
    const ml = Number((state.water && state.water[activeDate]) || 0);
    const goalMl = Math.max(500, Number(state.settings.waterGoalMl) || 3000);
    const pct = Math.min(100, Math.round((ml / goalMl) * 100));
    const curEl = $('waterCurrent');
    if (curEl) curEl.textContent = fmtLiters(ml);
    const goalEl = $('waterGoalLabel');
    if (goalEl) goalEl.textContent = fmtLiters(goalMl);
    const pill = $('waterPctPill');
    if (pill) pill.textContent = `${pct}%`;
    const bar = $('waterBar');
    if (bar) bar.style.width = `${pct}%`;
    const dashWater = $('dashWaterMeta');
    if (dashWater) dashWater.textContent = `💧 ${fmtLiters(ml)} / ${fmtLiters(goalMl)}`;
  }

  // Protein Sources Catalog Browser
  function logFoodFromCatalog(food) {
    const protein = round1(food.defaultQty * food.perUnit);
    const defaultSlot = food.cat === 'dairy' ? 'Snack' : (food.diet === 'egg' ? 'Breakfast' : 'Lunch');
    state.meals.unshift({
      id: uid(),
      presetId: null,
      name: food.name,
      qty: food.defaultQty,
      unit: food.unit,
      protein,
      slot: defaultSlot,
      notes: 'Added from protein catalog',
      date: activeDate,
      time: formatTimeNow(),
      createdAt: Date.now()
    });
    saveState();
    renderAll();
    showToast(`Logged ${food.name} (+${fmtGrams(protein)})`);
  }

  function addCatalogToStaples(food) {
    const exists = state.presets.some((p) => p.name.toLowerCase() === food.name.toLowerCase());
    if (exists) {
      showToast(`"${food.name}" is already in your checklist`);
      return;
    }
    const protein = round1(food.defaultQty * food.perUnit);
    const defaultSlot = food.diet === 'egg' ? 'Breakfast' : (food.cat === 'dairy' ? 'Snack' : 'Lunch');
    state.presets.push({
      id: uid(),
      name: food.name,
      qty: food.defaultQty,
      unit: food.unit,
      protein,
      slot: defaultSlot,
      diet: food.diet
    });
    saveState();
    renderAll();
    showToast(`Saved "${food.name}" to your daily checklist!`);
  }

  function renderProteinCatalog() {
    const grid = $('proteinCatalog');
    if (!grid) return;
    const diet = state.settings.diet || 'nonveg';
    const dietLabel = diet === 'veg' ? 'Pure Veg' : diet === 'egg' ? 'Veg + Eggs' : 'Non-Veg (All)';
    const sub = $('catalogSub');
    if (sub) sub.textContent = `Showing ${dietLabel} sources — tap + Log or save as a daily staple.`;
    const lbl = $('proDietLabel');
    if (lbl) lbl.textContent = dietLabel;

    const list = FOOD_DB.filter((f) => {
      if (!isFoodAllowed(f, diet)) return false;
      if (catalogCategory !== 'all' && f.cat !== catalogCategory) return false;
      if (catalogSearchQuery && !f.name.toLowerCase().includes(catalogSearchQuery)) return false;
      return true;
    });

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No matching ${dietLabel} foods found. Use the manual form on the left to add any custom food!</div>`;
      return;
    }

    grid.innerHTML = list.map((f) => {
      const est = round1(f.defaultQty * f.perUnit);
      const badgeLabel = f.diet === 'veg' ? 'Veg' : f.diet === 'egg' ? 'Egg' : 'Non-Veg';
      return `
        <div class="catalog-item">
          <div class="catalog-top">
            <div class="catalog-name">${escapeHtml(f.name)}</div>
            <span class="diet-badge ${f.diet}">${badgeLabel}</span>
          </div>
          <div class="catalog-meta">${f.defaultQty}${f.unit === 'g' ? 'g' : ` ${f.unit}`} → <strong>${fmtGrams(est)} protein</strong> · ${escapeHtml(f.hint)}</div>
          <div class="catalog-btns">
            <button class="btn btn-teal btn-sm" style="flex:1;padding:5px 8px;font-size:0.75rem;" data-cat-log="${escapeHtml(f.name)}" type="button">+ Log</button>
            <button class="btn btn-ghost btn-sm" style="padding:5px 8px;font-size:0.75rem;" data-cat-staple="${escapeHtml(f.name)}" type="button">+ Staple</button>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-cat-log]').forEach((b) => {
      b.addEventListener('click', () => {
        const f = FOOD_DB.find((x) => x.name === b.dataset.catLog);
        if (f) logFoodFromCatalog(f);
      });
    });
    grid.querySelectorAll('[data-cat-staple]').forEach((b) => {
      b.addEventListener('click', () => {
        const f = FOOD_DB.find((x) => x.name === b.dataset.catStaple);
        if (f) addCatalogToStaples(f);
      });
    });
  }

  document.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      catalogCategory = btn.dataset.cat;
      document.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('active', b === btn));
      renderProteinCatalog();
    });
  });

  if ($('catalogSearch')) {
    $('catalogSearch').addEventListener('input', (e) => {
      catalogSearchQuery = e.target.value.trim().toLowerCase();
      renderProteinCatalog();
    });
  }

  // One-time Protein Guide dismiss
  if ($('dismissProteinGuideBtn')) {
    $('dismissProteinGuideBtn').addEventListener('click', () => {
      state.settings.proteinGuideDismissed = true;
      saveState();
      $('proteinGuideCard').hidden = true;
    });
  }

  // Monthly Expense Analysis
  function shiftMonthStr(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
  }

  function formatMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  }

  if ($('prevMonthBtn')) {
    $('prevMonthBtn').addEventListener('click', () => {
      analysisMonth = shiftMonthStr(analysisMonth, -1);
      renderMonthlyAnalysis();
    });
  }
  if ($('nextMonthBtn')) {
    $('nextMonthBtn').addEventListener('click', () => {
      analysisMonth = shiftMonthStr(analysisMonth, 1);
      renderMonthlyAnalysis();
    });
  }
  if ($('exportMonthCsvBtn')) {
    $('exportMonthCsvBtn').addEventListener('click', () => {
      const monthExp = state.expenses.filter((e) => e.date.startsWith(analysisMonth)).sort((a, b) => a.date.localeCompare(b.date));
      const rows = [['Date', 'Time', 'Title', 'Amount', 'Description']];
      monthExp.forEach((e) => rows.push([e.date, e.time || '', e.title, e.amount, e.description || '']));
      downloadFile(`dailylog-expenses-${analysisMonth}.csv`, rows.map((r) => r.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
      showToast(`Exported ${formatMonthLabel(analysisMonth)} expenses`);
    });
  }

  function renderMonthlyAnalysis() {
    const lbl = $('analysisMonthLabel');
    if (!lbl) return;
    lbl.textContent = formatMonthLabel(analysisMonth);

    const [y, m] = analysisMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const today = getLocalDateStr();
    const isCurrentMonth = today.startsWith(analysisMonth);
    const elapsedDays = isCurrentMonth ? Math.max(1, Number(today.slice(8, 10))) : daysInMonth;

    const monthExp = state.expenses.filter((e) => e.date.startsWith(analysisMonth));
    const total = round2(monthExp.reduce((s, e) => s + (Number(e.amount) || 0), 0));
    const avg = round2(total / elapsedDays);

    const byDay = {};
    for (let d = 1; d <= daysInMonth; d++) byDay[d] = 0;
    monthExp.forEach((e) => {
      const dayNum = Number(e.date.slice(8, 10));
      byDay[dayNum] = round2((byDay[dayNum] || 0) + (Number(e.amount) || 0));
    });

    let maxVal = 0;
    let maxDay = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      if (byDay[d] > maxVal) {
        maxVal = byDay[d];
        maxDay = d;
      }
    }

    $('mKpiTotal').textContent = fmtMoney(total);
    $('mKpiAvg').textContent = fmtMoney(avg);
    $('mKpiMax').textContent = maxVal > 0 ? fmtMoney(maxVal) : fmtMoney(0);
    $('mKpiMaxDay').textContent = maxDay > 0 ? `${maxDay} ${formatMonthLabel(analysisMonth).split(' ')[0]}` : '—';
    $('mKpiCount').textContent = String(monthExp.length);

    const dailyBudget = parseFloat(state.settings.dailyBudget);
    if (dailyBudget > 0) {
      const mBudget = dailyBudget * daysInMonth;
      const bPct = Math.round((total / mBudget) * 100);
      $('mKpiBudget').textContent = `${bPct}% of ${fmtCompactMoney(mBudget)}/mo`;
    } else {
      $('mKpiBudget').textContent = 'No limit set';
    }

    const barMax = Math.max(100, maxVal);
    const barsEl = $('monthBarsChart');
    barsEl.innerHTML = Array.from({ length: daysInMonth }, (_, idx) => {
      const d = idx + 1;
      const ds = `${analysisMonth}-${pad(d)}`;
      const v = byDay[d] || 0;
      const h = v > 0 ? Math.max(8, Math.round((v / barMax) * 100)) : 3;
      const showNum = d === 1 || d % 5 === 0 || d === daysInMonth || ds === activeDate;
      return `
        <div class="mbar-col ${v === 0 ? 'empty' : ''} ${ds === activeDate ? 'active' : ''}" data-month-date="${ds}" title="${ds}: ${fmtMoney(v)}">
          <div class="mbar-fill" style="height:${h}%"></div>
          <span class="mbar-day">${showNum ? d : ''}</span>
        </div>
      `;
    }).join('');
    barsEl.querySelectorAll('[data-month-date]').forEach((col) => {
      col.addEventListener('click', () => setActiveDate(col.dataset.monthDate));
    });

    // Top Spending Breakdown (grouped by normalized title)
    const groups = {};
    monthExp.forEach((e) => {
      const key = (e.title || 'Other').trim();
      const norm = key.toLowerCase();
      if (!groups[norm]) groups[norm] = { label: key, total: 0, count: 0 };
      groups[norm].total = round2(groups[norm].total + (Number(e.amount) || 0));
      groups[norm].count += 1;
    });
    const top = Object.values(groups).sort((a, b) => b.total - a.total).slice(0, 5);
    const topEl = $('topSpendsList');
    if (top.length === 0) {
      topEl.innerHTML = `<div class="empty-state">No expenses recorded in ${formatMonthLabel(analysisMonth)} yet.</div>`;
    } else {
      topEl.innerHTML = top.map((g) => {
        const pct = total > 0 ? Math.round((g.total / total) * 100) : 0;
        return `
          <div class="top-spend-row">
            <div class="top-spend-head">
              <span>${escapeHtml(g.label)} <span class="subtle-text">(${g.count}×)</span></span>
              <span>${fmtMoney(g.total)} · ${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill indigo" style="width:${Math.max(4, pct)}%"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // One-Time Onboarding Wizard
  let onbDiet = 'nonveg';
  let onbStep = 1;

  function showOnboarding() {
    onbDiet = state.settings.diet || 'nonveg';
    $('onbName').value = state.settings.name || '';
    $('onbWeight').value = state.settings.bodyWeightKg || 78;
    $('onbProteinGoal').value = state.settings.proteinGoal || 120;
    $('onbWaterGoal').value = ((state.settings.waterGoalMl || 3000) / 1000).toString();
    $('onbBudget').value = state.settings.dailyBudget || '';
    document.querySelectorAll('[data-onb-diet]').forEach((b) => b.classList.toggle('active', b.dataset.onbDiet === onbDiet));
    document.querySelectorAll('[data-onb-theme]').forEach((b) => b.classList.toggle('active', b.dataset.onbTheme === (state.settings.theme || 'light')));
    updateOnbProteinHint();
    setOnbStep(1);
    $('onboardingOverlay').hidden = false;
  }

  function setOnbStep(step) {
    onbStep = step;
    [1, 2, 3].forEach((n) => {
      const el = $(`onbStep${n}`);
      if (el) el.hidden = n !== step;
    });
    document.querySelectorAll('[data-onb-dot]').forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.onbDot) <= step);
    });
  }

  function updateOnbProteinHint() {
    const wt = parseFloat($('onbWeight').value) || 0;
    if (wt > 0) {
      const low = Math.round(wt * 1.4);
      const mid = Math.round(wt * 1.55);
      $('onbProteinHint').textContent = `Recommended for ${wt} kg: ~${low}g–${Math.round(wt * 1.8)}g/day (auto-suggested ${mid}g).`;
    }
  }

  if ($('onbWeight')) {
    $('onbWeight').addEventListener('input', () => {
      const wt = parseFloat($('onbWeight').value) || 0;
      if (wt >= 25) $('onbProteinGoal').value = Math.round(wt * 1.55);
      updateOnbProteinHint();
    });
  }

  document.querySelectorAll('[data-onb-diet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onbDiet = btn.dataset.onbDiet;
      document.querySelectorAll('[data-onb-diet]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.querySelectorAll('[data-onb-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.theme = btn.dataset.onbTheme;
      document.querySelectorAll('[data-onb-theme]').forEach((b) => b.classList.toggle('active', b === btn));
      applyTheme();
    });
  });

  function applyStarterStaplesForDiet(diet) {
    if (diet === 'veg') {
      state.presets = [
        { id: 'preset-paneer', name: 'Paneer', qty: 150, unit: 'g', protein: 27, slot: 'Lunch', diet: 'veg' },
        { id: 'preset-soya', name: 'Soya chunks (dry)', qty: 50, unit: 'g', protein: 26, slot: 'Dinner', diet: 'veg' },
        { id: 'preset-whey', name: 'Whey protein', qty: 1, unit: 'scoop', protein: 24, slot: 'Snack', diet: 'veg' }
      ];
    } else if (diet === 'egg') {
      state.presets = [
        { id: 'preset-eggs', name: 'Boiled eggs', qty: 5, unit: 'eggs', protein: 31, slot: 'Breakfast', diet: 'egg' },
        { id: 'preset-paneer', name: 'Paneer', qty: 150, unit: 'g', protein: 27, slot: 'Lunch', diet: 'veg' }
      ];
    } else {
      state.presets = [
        { id: 'preset-eggs', name: 'Boiled eggs', qty: 5, unit: 'eggs', protein: 31, slot: 'Breakfast', diet: 'egg' },
        { id: 'preset-chicken', name: 'Cooked chicken breast', qty: 200, unit: 'g', protein: 62, slot: 'Lunch', diet: 'nonveg' }
      ];
    }
  }

  function finishOnboarding(skipped = false) {
    if (!skipped) {
      const prevDiet = state.settings.diet;
      state.settings.name = $('onbName').value.trim();
      state.settings.bodyWeightKg = Math.max(25, parseFloat($('onbWeight').value) || 78);
      state.settings.diet = onbDiet;
      state.settings.proteinGoal = Math.max(20, parseInt($('onbProteinGoal').value, 10) || 120);
      state.settings.waterGoalMl = Math.round(Math.max(0.5, parseFloat($('onbWaterGoal').value) || 3) * 1000);
      const bRaw = $('onbBudget').value.trim();
      state.settings.dailyBudget = bRaw ? Math.max(0, parseFloat(bRaw)) : '';
      if (state.meals.length === 0 && (prevDiet !== onbDiet || state.presets.length === 0)) {
        applyStarterStaplesForDiet(onbDiet);
      }
    }
    state.settings.onboardingDone = true;
    saveState();
    applyTheme();
    syncSettingsForm();
    populateFoodDatalist();
    $('onboardingOverlay').hidden = true;
    renderAll();
    showToast(skipped ? 'Setup skipped — customize anytime in Settings.' : 'Welcome to DailyLog! All set.');
  }

  if ($('onbNext1Btn')) $('onbNext1Btn').addEventListener('click', () => setOnbStep(2));
  if ($('onbBack2Btn')) $('onbBack2Btn').addEventListener('click', () => setOnbStep(1));
  if ($('onbNext2Btn')) $('onbNext2Btn').addEventListener('click', () => setOnbStep(3));
  if ($('onbBack3Btn')) $('onbBack3Btn').addEventListener('click', () => setOnbStep(2));
  if ($('onbSkipBtn')) $('onbSkipBtn').addEventListener('click', () => finishOnboarding(true));
  if ($('onbFinishBtn')) $('onbFinishBtn').addEventListener('click', () => finishOnboarding(false));
  if ($('rerunOnboardingBtn')) $('rerunOnboardingBtn').addEventListener('click', showOnboarding);

  // Expenses CRUD
  function resetExpenseForm() {
    $('expenseForm').reset();
    $('expEditId').value = '';
    $('expDate').value = activeDate;
    $('expFormTitle').textContent = 'Add Expense';
    $('expSubmitBtn').textContent = 'Add Expense';
    $('expCancelEditBtn').hidden = true;
  }

  $('expCancelEditBtn').addEventListener('click', resetExpenseForm);

  $('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('expTitle').value.trim();
    const amount = parseFloat($('expAmount').value);
    const description = $('expDesc').value.trim();
    const date = $('expDate').value || activeDate;
    const editId = $('expEditId').value;

    if (!title) {
      showToast('Please enter a title for the expense.');
      $('expTitle').focus();
      return;
    }
    if (Number.isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid amount greater than 0.');
      $('expAmount').focus();
      return;
    }

    if (editId) {
      const idx = state.expenses.findIndex((x) => x.id === editId);
      if (idx !== -1) {
        state.expenses[idx] = { ...state.expenses[idx], title, amount: round2(amount), description, date };
        showToast('Expense updated');
      }
    } else {
      state.expenses.unshift({
        id: uid(),
        title,
        amount: round2(amount),
        description,
        date,
        time: formatTimeNow(),
        createdAt: Date.now()
      });
      showToast(`Added ${title} (${fmtMoney(amount)})`);
    }

    saveState();
    resetExpenseForm();
    if (date !== activeDate) setActiveDate(date);
    else renderAll();
    $('expTitle').focus();
  });

  function round2(n) {
    return Math.round(Number(n) * 100) / 100;
  }

  function startEditExpense(id) {
    const item = state.expenses.find((x) => x.id === id);
    if (!item) return;
    switchView('expenses');
    $('expEditId').value = item.id;
    $('expTitle').value = item.title;
    $('expAmount').value = item.amount;
    $('expDesc').value = item.description || '';
    $('expDate').value = item.date;
    $('expFormTitle').textContent = 'Edit Expense';
    $('expSubmitBtn').textContent = 'Save Changes';
    $('expCancelEditBtn').hidden = false;
    $('expTitle').focus();
  }

  function deleteExpense(id) {
    const idx = state.expenses.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const removed = state.expenses[idx];
    state.expenses.splice(idx, 1);
    saveState();
    renderAll();
    showToast(`Deleted "${removed.title}"`, () => {
      state.expenses.splice(Math.min(idx, state.expenses.length), 0, removed);
      saveState();
      renderAll();
    });
  }

  // Expense filter controls
  document.querySelectorAll('[data-exp-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      expRange = btn.dataset.expRange;
      document.querySelectorAll('[data-exp-range]').forEach((b) => b.classList.toggle('active', b === btn));
      renderExpenses();
    });
  });

  $('expSearch').addEventListener('input', (e) => {
    expSearchQuery = e.target.value.trim().toLowerCase();
    renderExpenses();
  });

  function getFilteredExpenses() {
    const today = getLocalDateStr();
    return state.expenses
      .filter((item) => {
        if (expRange === 'day' && item.date !== activeDate) return false;
        if (expRange === '7d' && (item.date < shiftDateStr(today, -6) || item.date > today)) return false;
        if (expRange === '30d' && (item.date < shiftDateStr(today, -29) || item.date > today)) return false;
        if (expSearchQuery) {
          const hay = `${item.title} ${item.description || ''}`.toLowerCase();
          if (!hay.includes(expSearchQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.date.localeCompare(a.date)) || ((b.createdAt || 0) - (a.createdAt || 0)));
  }

  // Meals CRUD
  function resetMealForm() {
    $('mealForm').reset();
    $('mealEditId').value = '';
    $('mealQty').value = '100';
    $('mealUnit').value = 'g';
    updateQtyUI();
    $('mealDate').value = activeDate;
    $('mealFormTitle').textContent = 'Log Meal Manually';
    $('mealSubmitBtn').textContent = 'Log Meal';
    $('mealCancelEditBtn').hidden = true;
    $('saveAsPresetCheck').checked = false;
    $('foodAutoHint').textContent = 'Pick a common food or type anything — protein is editable.';
  }

  $('mealCancelEditBtn').addEventListener('click', resetMealForm);

  $('mealForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('mealName').value.trim();
    const qty = parseFloat($('mealQty').value) || 1;
    const unit = $('mealUnit').value || 'serving';
    const protein = parseFloat($('mealProtein').value);
    const slot = $('mealSlot').value || 'Lunch';
    const notes = $('mealNotes').value.trim();
    const date = $('mealDate').value || activeDate;
    const editId = $('mealEditId').value;

    if (!name) {
      showToast('Please enter the food or meal name.');
      $('mealName').focus();
      return;
    }
    if (Number.isNaN(protein) || protein < 0) {
      showToast('Please enter valid protein grams.');
      $('mealProtein').focus();
      return;
    }

    if (editId) {
      const idx = state.meals.findIndex((x) => x.id === editId);
      if (idx !== -1) {
        state.meals[idx] = { ...state.meals[idx], name, qty, unit, protein: round1(protein), slot, notes, date };
        showToast('Meal updated');
      }
    } else {
      state.meals.unshift({
        id: uid(),
        presetId: null,
        name,
        qty,
        unit,
        protein: round1(protein),
        slot,
        notes,
        date,
        time: formatTimeNow(),
        createdAt: Date.now()
      });
      if ($('saveAsPresetCheck').checked) {
        const exists = state.presets.some((p) => p.name.toLowerCase() === name.toLowerCase() && p.qty === qty && p.unit === unit);
        if (!exists) {
          state.presets.push({ id: uid(), name, qty, unit, protein: round1(protein), slot });
        }
      }
      showToast(`Logged ${name} (+${fmtGrams(protein)})`);
    }

    saveState();
    resetMealForm();
    if (date !== activeDate) setActiveDate(date);
    else renderAll();
  });

  function logPreset(presetId) {
    const preset = state.presets.find((p) => p.id === presetId);
    if (!preset) return;
    state.meals.unshift({
      id: uid(),
      presetId: preset.id,
      name: preset.name,
      qty: preset.qty,
      unit: preset.unit,
      protein: round1(preset.protein),
      slot: preset.slot,
      notes: 'Logged from daily checklist',
      date: activeDate,
      time: formatTimeNow(),
      createdAt: Date.now()
    });
    saveState();
    renderAll();
    showToast(`Logged ${preset.name} (+${fmtGrams(preset.protein)})`);
  }

  function startEditMeal(id) {
    const item = state.meals.find((x) => x.id === id);
    if (!item) return;
    switchView('protein');
    $('mealEditId').value = item.id;
    $('mealName').value = item.name;
    $('mealQty').value = item.qty;
    $('mealUnit').value = item.unit;
    $('mealProtein').value = item.protein;
    $('mealSlot').value = item.slot || 'Lunch';
    $('mealNotes').value = item.notes || '';
    $('mealDate').value = item.date;
    $('mealFormTitle').textContent = 'Edit Meal';
    $('mealSubmitBtn').textContent = 'Save Changes';
    $('mealCancelEditBtn').hidden = false;
    $('mealName').focus();
  }

  function deleteMeal(id) {
    const idx = state.meals.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const removed = state.meals[idx];
    state.meals.splice(idx, 1);
    saveState();
    renderAll();
    showToast(`Removed "${removed.name}"`, () => {
      state.meals.splice(Math.min(idx, state.meals.length), 0, removed);
      saveState();
      renderAll();
    });
  }

  // Preset Modal CRUD
  function openPresetModal(presetId = null) {
    const modal = $('presetModal');
    if (presetId) {
      const p = state.presets.find((x) => x.id === presetId);
      if (!p) return;
      $('presetModalTitle').textContent = 'Edit Daily Meal Staple';
      $('presetEditId').value = p.id;
      $('presetName').value = p.name;
      $('presetQty').value = p.qty;
      $('presetUnit').value = p.unit;
      $('presetProtein').value = p.protein;
      $('presetSlot').value = p.slot;
    } else {
      $('presetForm').reset();
      $('presetModalTitle').textContent = 'New Daily Meal Staple';
      $('presetEditId').value = '';
      $('presetQty').value = '1';
      $('presetUnit').value = 'serving';
    }
    modal.hidden = false;
    setTimeout(() => $('presetName').focus(), 40);
  }

  function closePresetModal() {
    $('presetModal').hidden = true;
  }

  $('addPresetBtn').addEventListener('click', () => openPresetModal(null));
  $('closePresetModalBtn').addEventListener('click', closePresetModal);
  $('cancelPresetModalBtn').addEventListener('click', closePresetModal);
  $('presetModal').addEventListener('click', (e) => {
    if (e.target === $('presetModal')) closePresetModal();
  });

  $('presetForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('presetEditId').value;
    const name = $('presetName').value.trim();
    const qty = parseFloat($('presetQty').value) || 1;
    const unit = $('presetUnit').value || 'serving';
    const protein = parseFloat($('presetProtein').value);
    const slot = $('presetSlot').value || 'Lunch';
    if (!name || Number.isNaN(protein) || protein < 0) return;

    if (id) {
      const idx = state.presets.findIndex((x) => x.id === id);
      if (idx !== -1) state.presets[idx] = { id, name, qty, unit, protein: round1(protein), slot };
      showToast('Staple updated');
    } else {
      state.presets.push({ id: uid(), name, qty, unit, protein: round1(protein), slot });
      showToast(`Added "${name}" to checklist`);
    }
    saveState();
    closePresetModal();
    renderAll();
  });

  function deletePreset(id) {
    const idx = state.presets.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const removed = state.presets[idx];
    state.presets.splice(idx, 1);
    saveState();
    renderAll();
    showToast(`Removed "${removed.name}"`, () => {
      state.presets.splice(Math.min(idx, state.presets.length), 0, removed);
      saveState();
      renderAll();
    });
  }

  // Notes CRUD
  function resetNoteForm() {
    $('noteForm').reset();
    $('noteEditId').value = '';
    $('noteDate').value = activeDate;
    $('noteFormTitle').textContent = 'Add Note';
    $('noteSubmitBtn').textContent = 'Save Note';
    $('noteCancelEditBtn').hidden = true;
    $('notePinned').checked = false;
  }

  $('noteCancelEditBtn').addEventListener('click', resetNoteForm);

  $('noteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('noteTitle').value.trim();
    const body = $('noteBody').value.trim();
    const date = $('noteDate').value || activeDate;
    const pinned = $('notePinned').checked;
    const editId = $('noteEditId').value;

    if (!body) {
      showToast('Please write something in your note.');
      $('noteBody').focus();
      return;
    }

    if (editId) {
      const idx = state.notes.findIndex((n) => n.id === editId);
      if (idx !== -1) {
        state.notes[idx] = { ...state.notes[idx], title, body, date, pinned, updatedAt: Date.now() };
        showToast('Note updated');
      }
    } else {
      state.notes.unshift({
        id: uid(),
        title,
        body,
        date,
        time: formatTimeNow(),
        pinned,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      showToast('Note saved');
    }

    saveState();
    resetNoteForm();
    renderAll();
  });

  function startEditNote(id) {
    const n = state.notes.find((x) => x.id === id);
    if (!n) return;
    switchView('notes');
    $('noteEditId').value = n.id;
    $('noteTitle').value = n.title || '';
    $('noteBody').value = n.body || '';
    $('noteDate').value = n.date || activeDate;
    $('notePinned').checked = Boolean(n.pinned);
    $('noteFormTitle').textContent = 'Edit Note';
    $('noteSubmitBtn').textContent = 'Save Changes';
    $('noteCancelEditBtn').hidden = false;
    $('noteBody').focus();
  }

  function toggleNotePin(id) {
    const n = state.notes.find((x) => x.id === id);
    if (!n) return;
    n.pinned = !n.pinned;
    saveState();
    renderAll();
  }

  function deleteNote(id) {
    const idx = state.notes.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const removed = state.notes[idx];
    state.notes.splice(idx, 1);
    saveState();
    renderAll();
    showToast('Note deleted', () => {
      state.notes.splice(Math.min(idx, state.notes.length), 0, removed);
      saveState();
      renderAll();
    });
  }

  document.querySelectorAll('[data-note-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      noteRange = btn.dataset.noteRange;
      document.querySelectorAll('[data-note-range]').forEach((b) => b.classList.toggle('active', b === btn));
      renderNotes();
    });
  });

  $('noteSearch').addEventListener('input', (e) => {
    noteSearchQuery = e.target.value.trim().toLowerCase();
    renderNotes();
  });

  function getFilteredNotes() {
    return state.notes
      .filter((n) => {
        if (noteRange === 'day' && n.date !== activeDate) return false;
        if (noteRange === 'pinned' && !n.pinned) return false;
        if (noteSearchQuery) {
          const hay = `${n.title || ''} ${n.body || ''}`.toLowerCase();
          if (!hay.includes(noteSearchQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || ((b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)));
  }

  function renderNoteCard(n, compact = false) {
    return `
      <div class="note-card ${n.pinned ? 'pinned' : ''}">
        <div class="note-card-head">
          <div class="note-title">${escapeHtml(n.title || 'Untitled Note')}</div>
          <button class="pin-btn ${n.pinned ? 'active' : ''}" data-pin-note="${escapeHtml(n.id)}" type="button" title="${n.pinned ? 'Unpin' : 'Pin note'}" aria-label="${n.pinned ? 'Unpin note' : 'Pin note'}">${n.pinned ? '★' : '☆'}</button>
        </div>
        <div class="note-body">${escapeHtml(n.body)}</div>
        <div class="note-foot">
          <span>${formatDisplayDate(n.date)}${n.time ? ` · ${escapeHtml(n.time)}` : ''}</span>
          ${compact ? '' : `
            <div class="row-actions">
              <button class="mini-icon-btn" data-edit-note="${escapeHtml(n.id)}" type="button">Edit</button>
              <button class="mini-icon-btn delete" data-del-note="${escapeHtml(n.id)}" type="button">Del</button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function bindNoteActions(container) {
    container.querySelectorAll('[data-pin-note]').forEach((b) => {
      b.addEventListener('click', () => toggleNotePin(b.dataset.pinNote));
    });
    container.querySelectorAll('[data-edit-note]').forEach((b) => {
      b.addEventListener('click', () => startEditNote(b.dataset.editNote));
    });
    container.querySelectorAll('[data-del-note]').forEach((b) => {
      b.addEventListener('click', () => deleteNote(b.dataset.delNote));
    });
  }

  function renderNotes() {
    renderGoals();
    const filtered = getFilteredNotes();
    const list = $('noteList');
    if (filtered.length === 0) {
      list.innerHTML = `<div class="empty-state">No notes yet. Jot down grocery lists, reminders, or workout thoughts using the form.</div>`;
      return;
    }
    list.innerHTML = filtered.map((n) => renderNoteCard(n, false)).join('');
    bindNoteActions(list);
  }

  // Daily Goals CRUD (inside Notes)
  function getGoalsForDate(dateStr) {
    return state.goals.filter((g) => g.recurring || g.date === dateStr);
  }

  function isGoalDone(goal, dateStr) {
    return Boolean(goal.completedDates && goal.completedDates[dateStr]);
  }

  $('goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('goalInput').value.trim();
    const recurring = $('goalRepeat').checked;
    if (!text) {
      showToast('Enter a goal first.');
      $('goalInput').focus();
      return;
    }
    state.goals.push({
      id: uid(),
      text,
      recurring,
      date: activeDate,
      completedDates: {},
      createdAt: Date.now()
    });
    $('goalInput').value = '';
    saveState();
    renderAll();
    showToast(recurring ? 'Daily goal added' : `Goal added for ${formatDisplayDate(activeDate)}`);
  });

  function toggleGoal(id) {
    const g = state.goals.find((x) => x.id === id);
    if (!g) return;
    if (!g.completedDates || typeof g.completedDates !== 'object') g.completedDates = {};
    if (g.completedDates[activeDate]) {
      delete g.completedDates[activeDate];
    } else {
      g.completedDates[activeDate] = true;
    }
    saveState();
    renderAll();
  }

  function deleteGoal(id) {
    const idx = state.goals.findIndex((x) => x.id === id);
    if (idx === -1) return;
    const removed = state.goals[idx];
    state.goals.splice(idx, 1);
    saveState();
    renderAll();
    showToast(`Deleted goal "${removed.text}"`, () => {
      state.goals.splice(Math.min(idx, state.goals.length), 0, removed);
      saveState();
      renderAll();
    });
  }

  function renderGoals() {
    const goals = getGoalsForDate(activeDate);
    const doneCount = goals.filter((g) => isGoalDone(g, activeDate)).length;
    const pct = goals.length > 0 ? Math.round((doneCount / goals.length) * 100) : 0;

    $('goalsSummary').textContent = goals.length > 0
      ? `${doneCount} of ${goals.length} completed`
      : 'Add goals you want to finish today (or every day).';
    $('goalsPctPill').textContent = `${pct}%`;
    $('goalsProgressBar').style.width = `${pct}%`;

    const list = $('goalList');
    if (goals.length === 0) {
      list.innerHTML = `<div class="empty-state">No goals set for ${formatDisplayDate(activeDate)}. Add one above!</div>`;
      return;
    }
    list.innerHTML = goals.map((g) => {
      const done = isGoalDone(g, activeDate);
      return `
        <div class="goal-row ${done ? 'done' : ''}">
          <input class="goal-check" type="checkbox" ${done ? 'checked' : ''} data-toggle-goal="${escapeHtml(g.id)}" aria-label="${escapeHtml(g.text)}" />
          <span class="goal-text" data-toggle-goal-text="${escapeHtml(g.id)}">${escapeHtml(g.text)}</span>
          ${g.recurring ? `<span class="tag">Daily</span>` : `<span class="tag">One-time</span>`}
          <button class="mini-icon-btn delete" data-del-goal="${escapeHtml(g.id)}" type="button">Del</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-toggle-goal]').forEach((chk) => {
      chk.addEventListener('change', () => toggleGoal(chk.dataset.toggleGoal));
    });
    list.querySelectorAll('[data-toggle-goal-text]').forEach((el) => {
      el.addEventListener('click', () => toggleGoal(el.dataset.toggleGoalText));
    });
    list.querySelectorAll('[data-del-goal]').forEach((btn) => {
      btn.addEventListener('click', () => deleteGoal(btn.dataset.delGoal));
    });
  }

  // Reminders CRUD & Checking
  $('reminderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const time = $('remTime').value;
    const label = $('remLabel').value.trim();
    if (!time || !label) return;
    state.reminders.push({ id: uid(), time, label, enabled: true });
    state.reminders.sort((a, b) => a.time.localeCompare(b.time));
    $('remLabel').value = '';
    saveState();
    renderReminders();
    checkDueReminders();
    showToast(`Reminder set for ${formatTime12h(time)}`);
  });

  function toggleReminder(id) {
    const r = state.reminders.find((x) => x.id === id);
    if (!r) return;
    r.enabled = !r.enabled;
    saveState();
    renderReminders();
    checkDueReminders();
  }

  function deleteReminder(id) {
    state.reminders = state.reminders.filter((x) => x.id !== id);
    saveState();
    renderReminders();
    checkDueReminders();
    showToast('Reminder deleted');
  }

  function updateNotificationStatusUI() {
    const title = $('notifStatusTitle');
    const sub = $('notifStatusSub');
    const btn = $('enableNotifBtn');

    if (!('Notification' in window)) {
      title.textContent = 'Browser notifications unavailable';
      sub.textContent = 'In-app banners still work. Download the .ics file below for phone/PC alerts.';
      btn.disabled = true;
      btn.textContent = 'Not Supported';
      return;
    }

    if (Notification.permission === 'granted') {
      title.textContent = 'Browser notifications enabled';
      sub.textContent = 'You will get alerts when a reminder time hits while this tab is open.';
      btn.textContent = 'Enabled';
      btn.disabled = true;
    } else if (Notification.permission === 'denied') {
      title.textContent = 'Notifications blocked in browser';
      sub.textContent = 'Allow them in site settings, or use the .ics calendar download below.';
      btn.textContent = 'Blocked';
      btn.disabled = true;
    } else {
      title.textContent = 'Browser notifications off';
      sub.textContent = 'Turn on alerts to receive reminders when this app is open.';
      btn.textContent = 'Enable Alerts';
      btn.disabled = false;
    }
  }

  async function fireBrowserNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: './icon.svg',
            badge: './icon.svg',
            tag: 'dailylog-reminder'
          });
          return;
        }
      }
      new Notification(title, { body, icon: './icon.svg' });
    } catch {
      // Ignore if environment forbids Notification constructor
    }
  }

  $('enableNotifBtn').addEventListener('click', async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    updateNotificationStatusUI();
    if (perm === 'granted') {
      showToast('Browser alerts enabled!');
      fireBrowserNotification('DailyLog Alerts Active', 'You will be reminded to log your daily protein & expenses.');
    } else {
      showToast('Permission not granted — you can still use .ics reminders.');
    }
  });

  $('testNotifBtn').addEventListener('click', () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      fireBrowserNotification('DailyLog Reminder Test', 'Time to manually log your 200g chicken breast & 5 boiled eggs.');
      showToast('Test notification sent');
    } else {
      showToast('In-app reminder active! Enable Alerts for browser popups.');
    }
    const banner = $('dueReminderBanner');
    $('dueReminderTitle').textContent = 'Test Reminder: Time to log your meals';
    $('dueReminderSub').textContent = 'Tap Open Protein Log to add your chicken breast, eggs, or custom meals.';
    banner.hidden = false;
    currentDueReminder = { id: '__test__' };
  });

  function checkDueReminders() {
    const today = getLocalDateStr();
    const nowTime = formatTimeNow();
    const dismissed = state.dismissedReminders[today] || {};
    const fired = state.firedReminders[today] || {};

    const dueList = state.reminders
      .filter((r) => r.enabled && r.time <= nowTime && !dismissed[r.id])
      .sort((a, b) => b.time.localeCompare(a.time));

    const badge = $('reminderBadge');
    badge.textContent = String(dueList.length);
    badge.hidden = dueList.length === 0;

    if (dueList.length > 0) {
      const latest = dueList[0];
      currentDueReminder = latest;
      $('dueReminderTitle').textContent = latest.label;
      $('dueReminderSub').textContent = `Scheduled for ${formatTime12h(latest.time)} · Remember to log manually for today.`;
      $('dueReminderBanner').hidden = false;

      if (!fired[latest.id]) {
        state.firedReminders[today] = { ...fired, [latest.id]: true };
        saveState();
        fireBrowserNotification('DailyLog Reminder', latest.label);
      }
    } else if (currentDueReminder && currentDueReminder.id !== '__test__') {
      $('dueReminderBanner').hidden = true;
      currentDueReminder = null;
    }
  }

  $('dueReminderLogBtn').addEventListener('click', () => {
    switchView('protein');
  });

  $('dueReminderDismissBtn').addEventListener('click', () => {
    const today = getLocalDateStr();
    if (currentDueReminder && currentDueReminder.id !== '__test__') {
      state.dismissedReminders[today] = { ...(state.dismissedReminders[today] || {}), [currentDueReminder.id]: true };
      saveState();
    }
    currentDueReminder = null;
    $('dueReminderBanner').hidden = true;
    checkDueReminders();
  });

  // Export .ics recurring calendar reminders
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportIcsReminders() {
    const enabled = state.reminders.filter((r) => r.enabled);
    if (enabled.length === 0) {
      showToast('Turn on at least one reminder first.');
      return;
    }
    const today = new Date();
    const ymd = `${today.getFullYear()}${pad(today.getMonth() + 1)}${pad(today.getDate())}`;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DailyLog//Expenses and Protein Tracker//EN',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:DailyLog Reminders'
    ];

    enabled.forEach((r) => {
      const [hh, mm] = r.time.split(':').map(Number);
      const dtStart = `${ymd}T${pad(hh)}${pad(mm)}00`;
      const endMin = hh * 60 + mm + 10;
      const dtEnd = `${ymd}T${pad(Math.floor(endMin / 60) % 24)}${pad(endMin % 60)}00`;
      const safeLabel = r.label.replace(/[,;\\]/g, ' ');
      lines.push(
        'BEGIN:VEVENT',
        `UID:${r.id}@dailylog.local`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:DailyLog: ${safeLabel}`,
        'DESCRIPTION:Open DailyLog to manually log your daily meal protein and expenses.',
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${safeLabel}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    downloadFile('dailylog-reminders.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
    showToast('Downloaded dailylog-reminders.ics');
  }

  $('exportIcsBtn').addEventListener('click', exportIcsReminders);

  // CSV & JSON Exports
  function csvCell(val) {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  }

  $('exportExpensesCsvBtn').addEventListener('click', () => {
    const rows = [['Date', 'Time', 'Title', 'Amount', 'Description']];
    state.expenses
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((e) => rows.push([e.date, e.time || '', e.title, e.amount, e.description || '']));
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    downloadFile(`dailylog-expenses-${getLocalDateStr()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Expenses exported to CSV');
  });

  $('exportProteinCsvBtn').addEventListener('click', () => {
    const rows = [['Date', 'Time', 'Meal', 'Quantity', 'Unit', 'Protein (g)', 'Slot', 'Notes']];
    state.meals
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((m) => rows.push([m.date, m.time || '', m.name, m.qty, m.unit, m.protein, m.slot || '', m.notes || '']));
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
    downloadFile(`dailylog-protein-${getLocalDateStr()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Protein logs exported to CSV');
  });

  $('exportJsonBtn').addEventListener('click', () => {
    downloadFile(`dailylog-backup-${getLocalDateStr()}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('Backup downloaded');
  });

  $('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid');
        const base = defaultState();
        state = {
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          meals: Array.isArray(parsed.meals) ? parsed.meals : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          goals: Array.isArray(parsed.goals) ? parsed.goals : [],
          water: parsed.water && typeof parsed.water === 'object' ? parsed.water : {},
          presets: Array.isArray(parsed.presets) ? parsed.presets : base.presets,
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : base.reminders,
          settings: { ...base.settings, ...(parsed.settings || {}) },
          firedReminders: parsed.firedReminders || {},
          dismissedReminders: parsed.dismissedReminders || {}
        };
        saveState();
        applyTheme();
        syncSettingsForm();
        renderAll();
        showToast('Backup restored successfully');
      } catch {
        showToast('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  $('clearAllDataBtn').addEventListener('click', () => {
    if (!confirm('Reset all expenses, meal logs, custom staples, and settings? This cannot be undone.')) return;
    state = defaultState();
    saveState();
    applyTheme();
    syncSettingsForm();
    renderAll();
    showToast('All data reset');
  });

  // Settings Form
  function syncSettingsForm() {
    $('setBodyWeight').value = state.settings.bodyWeightKg || 78;
    $('setProteinGoal').value = state.settings.proteinGoal || 120;
    if ($('setDiet')) $('setDiet').value = state.settings.diet || 'nonveg';
    if ($('setWaterGoal')) $('setWaterGoal').value = ((state.settings.waterGoalMl || 3000) / 1000).toString();
    $('setDailyBudget').value = state.settings.dailyBudget || '';
    $('setCurrency').value = state.settings.currency || '₹';
    $('setTheme').value = state.settings.theme || 'light';
    updateWeightHint();
    document.querySelectorAll('.currency-sym').forEach((el) => {
      el.textContent = state.settings.currency || '₹';
    });
  }

  function updateWeightHint() {
    const wt = parseFloat($('setBodyWeight').value) || 0;
    const hint = $('weightProteinHint');
    if (!hint) return;
    if (wt > 0) {
      const low = Math.round(wt * 1.4);
      const mid = Math.round(wt * 1.55);
      const high = Math.round(wt * 1.8);
      hint.textContent = `At ${wt} kg: ~${low}g–${high}g/day typical target (default ${mid}g).`;
    } else {
      hint.textContent = 'Enter your weight for suggested daily protein range.';
    }
  }

  $('setBodyWeight').addEventListener('input', updateWeightHint);

  document.querySelectorAll('[data-quick-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('setProteinGoal').value = btn.dataset.quickGoal;
    });
  });

  $('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const bodyWeightKg = Math.max(20, parseFloat($('setBodyWeight').value) || 78);
    const goal = Math.max(10, parseInt($('setProteinGoal').value, 10) || 120);
    const diet = $('setDiet') ? $('setDiet').value : (state.settings.diet || 'nonveg');
    const waterGoalMl = $('setWaterGoal') ? Math.round(Math.max(0.5, parseFloat($('setWaterGoal').value) || 3) * 1000) : (state.settings.waterGoalMl || 3000);
    const budgetRaw = $('setDailyBudget').value.trim();
    const currency = $('setCurrency').value.trim() || '₹';
    const theme = $('setTheme').value === 'dark' ? 'dark' : 'light';

    state.settings = {
      ...state.settings,
      bodyWeightKg,
      diet,
      proteinGoal: goal,
      waterGoalMl,
      dailyBudget: budgetRaw ? Math.max(0, parseFloat(budgetRaw)) : '',
      currency,
      theme
    };
    saveState();
    applyTheme();
    syncSettingsForm();
    populateFoodDatalist();
    renderAll();
    showToast('Preferences saved');
  });

  // Rendering Functions
  function getDayTotals(dateStr) {
    const dayExp = state.expenses.filter((e) => e.date === dateStr);
    const dayMeals = state.meals.filter((m) => m.date === dateStr);
    const spend = round2(dayExp.reduce((s, e) => s + (Number(e.amount) || 0), 0));
    const protein = round1(dayMeals.reduce((s, m) => s + (Number(m.protein) || 0), 0));
    return { dayExp, dayMeals, spend, protein };
  }

  function renderChecklist(containerId, dayMeals, allowManage) {
    const container = $(containerId);
    const diet = state.settings.diet || 'nonveg';
    const visiblePresets = state.presets.filter((p) => isPresetAllowed(p, diet));
    if (visiblePresets.length === 0) {
      container.innerHTML = `<div class="empty-state">No ${diet === 'veg' ? 'Veg ' : ''}daily meal staples yet. Pick from the Protein Sources Catalog below and tap "+ Staple"!</div>`;
      return;
    }

    container.innerHTML = visiblePresets.map((p) => {
      const loggedCount = dayMeals.filter((m) =>
        m.presetId === p.id || m.name.toLowerCase() === p.name.toLowerCase()
      ).length;
      return `
        <div class="preset-card ${loggedCount > 0 ? 'logged' : ''}">
          <div class="preset-top">
            <div>
              <div class="preset-name">${escapeHtml(p.name)}</div>
              <div class="preset-meta">${escapeHtml(p.qty)} ${escapeHtml(p.unit)} · ${escapeHtml(p.slot)}</div>
            </div>
            <div class="preset-grams">${fmtGrams(p.protein)}</div>
          </div>
          <div class="preset-actions">
            <button class="btn btn-sm ${loggedCount > 0 ? 'btn-ghost' : 'btn-teal'}" data-log-preset="${escapeHtml(p.id)}" type="button">
              ${loggedCount > 0 ? `✓ Logged (${loggedCount}) +` : '+ Log'}
            </button>
            ${allowManage ? `
              <div class="preset-mini-btns">
                <button class="mini-icon-btn" data-edit-preset="${escapeHtml(p.id)}" type="button">Edit</button>
                <button class="mini-icon-btn delete" data-del-preset="${escapeHtml(p.id)}" type="button">Del</button>
              </div>
            ` : `<span class="subtle-text">${loggedCount > 0 ? 'Done' : 'Pending'}</span>`}
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-log-preset]').forEach((btn) => {
      btn.addEventListener('click', () => logPreset(btn.dataset.logPreset));
    });
    container.querySelectorAll('[data-edit-preset]').forEach((btn) => {
      btn.addEventListener('click', () => openPresetModal(btn.dataset.editPreset));
    });
    container.querySelectorAll('[data-del-preset]').forEach((btn) => {
      btn.addEventListener('click', () => deletePreset(btn.dataset.delPreset));
    });
  }

  function renderExpenseRow(item, compact = false) {
    return `
      <div class="item-row">
        <div class="item-main">
          <div class="item-title">${escapeHtml(item.title)}</div>
          ${item.description ? `<div class="item-desc">${escapeHtml(item.description)}</div>` : ''}
          <div class="item-meta">
            <span>${formatDisplayDate(item.date)}</span>
            ${item.time ? `<span>· ${escapeHtml(item.time)}</span>` : ''}
          </div>
        </div>
        <div class="item-right">
          <div class="item-amount indigo">${fmtMoney(item.amount)}</div>
          ${compact ? '' : `
            <div class="row-actions">
              <button class="mini-icon-btn" data-edit-exp="${escapeHtml(item.id)}" type="button">Edit</button>
              <button class="mini-icon-btn delete" data-del-exp="${escapeHtml(item.id)}" type="button">Del</button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderMealRow(item, compact = false) {
    return `
      <div class="item-row">
        <div class="item-main">
          <div class="item-title">${escapeHtml(item.name)}</div>
          ${item.notes ? `<div class="item-desc">${escapeHtml(item.notes)}</div>` : ''}
          <div class="item-meta">
            <span class="tag">${escapeHtml(item.slot || 'Meal')}</span>
            <span>${escapeHtml(item.qty)} ${escapeHtml(item.unit)}</span>
            ${item.time ? `<span>· ${escapeHtml(item.time)}</span>` : ''}
          </div>
        </div>
        <div class="item-right">
          <div class="item-amount teal">+${fmtGrams(item.protein)}</div>
          ${compact ? '' : `
            <div class="row-actions">
              <button class="mini-icon-btn" data-edit-meal="${escapeHtml(item.id)}" type="button">Edit</button>
              <button class="mini-icon-btn delete" data-del-meal="${escapeHtml(item.id)}" type="button">Del</button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function bindExpenseActions(container) {
    container.querySelectorAll('[data-edit-exp]').forEach((b) => {
      b.addEventListener('click', () => startEditExpense(b.dataset.editExp));
    });
    container.querySelectorAll('[data-del-exp]').forEach((b) => {
      b.addEventListener('click', () => deleteExpense(b.dataset.delExp));
    });
  }

  function bindMealActions(container) {
    container.querySelectorAll('[data-edit-meal]').forEach((b) => {
      b.addEventListener('click', () => startEditMeal(b.dataset.editMeal));
    });
    container.querySelectorAll('[data-del-meal]').forEach((b) => {
      b.addEventListener('click', () => deleteMeal(b.dataset.delMeal));
    });
  }

  function render7DayCharts() {
    const days = [];
    for (let i = -6; i <= 0; i++) {
      const ds = shiftDateStr(activeDate, i);
      const totals = getDayTotals(ds);
      days.push({ date: ds, label: formatShortDay(ds), spend: totals.spend, protein: totals.protein });
    }

    const totalWeekSpend = round2(days.reduce((s, d) => s + d.spend, 0));
    const avgWeekProtein = round1(days.reduce((s, d) => s + d.protein, 0) / 7);
    const goal = state.settings.proteinGoal || 120;

    $('weekSpendSummary').textContent = `7-day total: ${fmtMoney(totalWeekSpend)}`;
    $('weekProteinSummary').textContent = `7-day avg: ${fmtGrams(avgWeekProtein)} / day`;

    const maxSpend = Math.max(100, ...days.map((d) => d.spend));
    const maxProtein = Math.max(goal, ...days.map((d) => d.protein), 10);

    const spendEl = $('spendChart');
    spendEl.innerHTML = `<div class="bar-chart">${days.map((d) => {
      const pct = d.spend > 0 ? Math.max(6, Math.round((d.spend / maxSpend) * 100)) : 2;
      return `
        <div class="bar-col ${d.date === activeDate ? 'active' : ''}" data-chart-date="${d.date}" title="${d.date}: ${fmtMoney(d.spend)}">
          <span class="bar-value">${d.spend > 0 ? fmtCompactMoney(d.spend) : '0'}</span>
          <div class="bar-track">
            <div class="bar-fill indigo" style="height:${pct}%"></div>
          </div>
          <span class="bar-label">${d.label}</span>
        </div>
      `;
    }).join('')}</div>`;

    const proEl = $('proteinChart');
    proEl.innerHTML = `<div class="bar-chart">${days.map((d) => {
      const pct = d.protein > 0 ? Math.max(6, Math.round((d.protein / maxProtein) * 100)) : 2;
      const met = d.protein >= goal;
      return `
        <div class="bar-col ${d.date === activeDate ? 'active' : ''}" data-chart-date="${d.date}" title="${d.date}: ${fmtGrams(d.protein)}">
          <span class="bar-value">${d.protein > 0 ? `${Math.round(d.protein)}g` : '0'}</span>
          <div class="bar-track">
            <div class="bar-fill ${met ? 'goal-met' : 'teal'}" style="height:${pct}%"></div>
          </div>
          <span class="bar-label">${d.label}</span>
        </div>
      `;
    }).join('')}</div>`;

    document.querySelectorAll('[data-chart-date]').forEach((col) => {
      col.addEventListener('click', () => setActiveDate(col.dataset.chartDate));
    });
  }

  function renderDashboard() {
    const { dayExp, dayMeals, spend, protein } = getDayTotals(activeDate);
    const goal = state.settings.proteinGoal || 120;
    const pct = Math.min(100, Math.round((protein / goal) * 100));
    const remaining = Math.max(0, round1(goal - protein));

    // Expense card
    $('dashSpendTotal').textContent = fmtMoney(spend);
    $('dashExpenseCount').textContent = `${dayExp.length} ${dayExp.length === 1 ? 'item' : 'items'}`;

    const monthPrefix = activeDate.slice(0, 7);
    const monthSpend = round2(state.expenses.filter((e) => e.date.startsWith(monthPrefix)).reduce((s, e) => s + Number(e.amount || 0), 0));
    $('dashMonthSpend').textContent = `This month: ${fmtMoney(monthSpend)}`;

    const budget = parseFloat(state.settings.dailyBudget);
    const budgetTrack = $('dashBudgetTrack');
    const budgetFill = $('dashBudgetFill');
    if (budget > 0) {
      const bPct = Math.round((spend / budget) * 100);
      budgetTrack.hidden = false;
      budgetFill.style.width = `${Math.min(100, bPct)}%`;
      budgetFill.className = `progress-fill ${spend > budget ? 'over' : 'indigo'}`;
      $('dashBudgetMeta').textContent = spend > budget
        ? `Over daily budget (${fmtMoney(budget)}) by ${fmtMoney(spend - budget)}`
        : `${fmtMoney(budget - spend)} left of ${fmtMoney(budget)} daily budget`;
    } else {
      budgetTrack.hidden = true;
      $('dashBudgetMeta').textContent = 'Tip: Set a daily budget in Reminders & Settings';
    }

    // Protein card
    $('dashProteinTotal').textContent = fmtGrams(protein);
    $('dashProteinGoal').textContent = `/ ${goal}g`;
    $('dashProteinPct').textContent = `${Math.round((protein / goal) * 100)}%`;
    $('dashProteinRing').style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct / 100));
    $('dashProteinRemaining').textContent = remaining > 0 ? `${fmtGrams(remaining)} left to reach goal` : 'Daily protein goal reached! 🎉';
    $('dashMealCount').textContent = `${dayMeals.length} ${dayMeals.length === 1 ? 'meal' : 'meals'} logged`;

    // Checklist, water, charts & monthly analysis
    renderChecklist('dashChecklist', dayMeals, false);
    renderWater();
    render7DayCharts();
    renderMonthlyAnalysis();

    const dashExpList = $('dashExpenseList');
    dashExpList.innerHTML = dayExp.length
      ? dayExp.slice(0, 4).map((item) => renderExpenseRow(item, true)).join('')
      : `<div class="empty-state">No expenses logged for ${formatDisplayDate(activeDate)}.</div>`;

    const dashMealList = $('dashMealList');
    dashMealList.innerHTML = dayMeals.length
      ? dayMeals.slice(0, 4).map((item) => renderMealRow(item, true)).join('')
      : `<div class="empty-state">No meals logged for ${formatDisplayDate(activeDate)}.</div>`;

    const dashGoals = getGoalsForDate(activeDate);
    const dashDoneGoals = dashGoals.filter((g) => isGoalDone(g, activeDate)).length;
    $('dashGoalsMeta').textContent = dashGoals.length
      ? `${dashDoneGoals} of ${dashGoals.length} daily goals done · pinned notes below`
      : 'Pinned notes & daily goals for today.';
    const dashGoalList = $('dashGoalList');
    dashGoalList.innerHTML = dashGoals.map((g) => {
      const done = isGoalDone(g, activeDate);
      return `<button class="dash-goal-chip ${done ? 'done' : ''}" data-dash-goal="${escapeHtml(g.id)}" type="button">${done ? '✓' : '○'} ${escapeHtml(g.text)}</button>`;
    }).join('');
    dashGoalList.querySelectorAll('[data-dash-goal]').forEach((btn) => {
      btn.addEventListener('click', () => toggleGoal(btn.dataset.dashGoal));
    });

    const dashNotes = state.notes
      .filter((n) => n.pinned || n.date === activeDate)
      .sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || ((b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)))
      .slice(0, 3);
    const dashNoteList = $('dashNoteList');
    dashNoteList.innerHTML = dashNotes.length
      ? dashNotes.map((n) => renderNoteCard(n, true)).join('')
      : `<div class="empty-state">No pinned or today's notes yet.</div>`;
    bindNoteActions(dashNoteList);
  }

  function renderExpenses() {
    const filtered = getFilteredExpenses();
    const total = round2(filtered.reduce((s, e) => s + Number(e.amount || 0), 0));
    const labels = {
      day: `Total for ${formatDisplayDate(activeDate)}`,
      '7d': 'Total for last 7 days',
      '30d': 'Total for last 30 days',
      all: 'Total across all days'
    };
    $('expRangeLabel').textContent = labels[expRange];
    $('expFilteredTotal').textContent = fmtMoney(total);
    $('expFilteredCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}`;

    const list = $('expenseList');
    if (filtered.length === 0) {
      list.innerHTML = `<div class="empty-state">No matching expenses found. Add your first spend using the form.</div>`;
      return;
    }
    list.innerHTML = filtered.map((item) => renderExpenseRow(item, false)).join('');
    bindExpenseActions(list);
  }

  function renderProtein() {
    const { dayMeals, protein } = getDayTotals(activeDate);
    const goal = state.settings.proteinGoal || 120;
    const rawPct = Math.round((protein / goal) * 100);
    const remaining = Math.max(0, round1(goal - protein));
    const wt = state.settings.bodyWeightKg || 78;
    const ratio = (goal / wt).toFixed(2);

    $('proHeroCurrent').textContent = fmtGrams(protein);
    $('proHeroGoal').textContent = `${goal}g (${wt} kg · ${ratio}g/kg)`;
    $('proHeroRemaining').textContent = remaining > 0 ? fmtGrams(remaining) : 'Goal hit!';
    $('proHeroPct').textContent = `${rawPct}%`;
    $('proHeroBar').style.width = `${Math.min(100, rawPct)}%`;
    $('mealListSub').textContent = `${dayMeals.length} ${dayMeals.length === 1 ? 'entry' : 'entries'} · ${fmtGrams(protein)} total`;

    const guideCard = $('proteinGuideCard');
    if (guideCard) guideCard.hidden = Boolean(state.settings.proteinGuideDismissed);

    renderWater();
    renderChecklist('proteinChecklist', dayMeals, true);
    renderProteinCatalog();

    const list = $('mealList');
    if (dayMeals.length === 0) {
      list.innerHTML = `<div class="empty-state">Nothing logged yet for ${formatDisplayDate(activeDate)}. Tap a staple above or log manually.</div>`;
      return;
    }
    list.innerHTML = dayMeals.map((item) => renderMealRow(item, false)).join('');
    bindMealActions(list);
  }

  function renderReminders() {
    updateNotificationStatusUI();
    const list = $('reminderList');
    if (state.reminders.length === 0) {
      list.innerHTML = `<div class="empty-state">No daily reminders set. Add one below.</div>`;
      return;
    }
    list.innerHTML = state.reminders
      .slice()
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((r) => `
        <div class="reminder-row">
          <div class="reminder-time">${formatTime12h(r.time)}</div>
          <div class="reminder-info">
            <div class="item-title">${escapeHtml(r.label)}</div>
            <div class="subtle-text">Daily · ${r.enabled ? 'Active' : 'Paused'}</div>
          </div>
          <div class="reminder-controls">
            <label class="switch" aria-label="Toggle reminder">
              <input type="checkbox" ${r.enabled ? 'checked' : ''} data-toggle-rem="${escapeHtml(r.id)}" />
              <span class="slider"></span>
            </label>
            <button class="mini-icon-btn delete" data-del-rem="${escapeHtml(r.id)}" type="button">Del</button>
          </div>
        </div>
      `).join('');

    list.querySelectorAll('[data-toggle-rem]').forEach((chk) => {
      chk.addEventListener('change', () => toggleReminder(chk.dataset.toggleRem));
    });
    list.querySelectorAll('[data-del-rem]').forEach((btn) => {
      btn.addEventListener('click', () => deleteReminder(btn.dataset.delRem));
    });
  }

  function renderAll() {
    const label = formatDisplayDate(activeDate);
    document.querySelectorAll('.active-date-label').forEach((el) => {
      el.textContent = label;
    });
    document.querySelectorAll('.currency-sym').forEach((el) => {
      el.textContent = state.settings.currency || '₹';
    });
    renderDashboard();
    renderExpenses();
    renderProtein();
    renderNotes();
    renderReminders();
  }

  // Register Service Worker for offline/PWA support
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'OPEN_PROTEIN_TAB') {
        switchView('protein');
      }
    });
  }

  // Keyboard shortcut: Esc closes modal or login overlay (if guest mode allowed)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('presetModal').hidden) closePresetModal();
      else if (!$('authOverlay').hidden && localStorage.getItem(GUEST_MODE_KEY) === '1') hideAuthOverlay();
    }
  });

  // ---------------------------------------------------------
  // Gmail / Google Login & Supabase Cloud Sync
  // ---------------------------------------------------------
  let supabaseClient = null;
  let currentUser = null;
  let realtimeChannel = null;
  let cloudPushTimer = null;
  let authMode = 'signin';
  let syncStatus = 'offline'; // 'offline' | 'syncing' | 'synced'

  function getCloudConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}');
      return {
        url: (saved.url || DEFAULT_SUPABASE_URL || '').trim().replace(/\/$/, ''),
        key: (saved.key || DEFAULT_SUPABASE_KEY || '').trim()
      };
    } catch {
      return { url: DEFAULT_SUPABASE_URL, key: DEFAULT_SUPABASE_KEY };
    }
  }

  function hasCloudConfig() {
    const cfg = getCloudConfig();
    return Boolean(cfg.url && cfg.key);
  }

  function setAuthMessage(text, type = 'error') {
    const el = $('authMessage');
    if (!text) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = text;
    el.className = `auth-alert ${type}`;
    el.hidden = false;
  }

  function showAuthOverlay() {
    setAuthMessage('');
    $('authOverlay').hidden = false;
  }

  function hideAuthOverlay() {
    $('authOverlay').hidden = true;
  }

  function setAuthMode(mode) {
    authMode = mode;
    document.querySelectorAll('[data-auth-mode]').forEach((b) => b.classList.toggle('active', b.dataset.authMode === mode));
    const pwField = $('authPasswordField');
    const pwInput = $('authPassword');
    const submitBtn = $('authSubmitBtn');

    if (mode === 'magic') {
      pwField.hidden = true;
      pwInput.required = false;
      submitBtn.textContent = 'Send Magic Link';
    } else if (mode === 'signup') {
      pwField.hidden = false;
      pwInput.required = true;
      pwInput.autocomplete = 'new-password';
      submitBtn.textContent = 'Create Account';
    } else {
      pwField.hidden = false;
      pwInput.required = true;
      pwInput.autocomplete = 'current-password';
      submitBtn.textContent = 'Sign In';
    }
    setAuthMessage('');
  }

  document.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setAuthMode(btn.dataset.authMode));
  });

  $('authPwToggle').addEventListener('click', () => {
    const input = $('authPassword');
    const isPw = input.type === 'password';
    input.type = isPw ? 'text' : 'password';
    $('authPwToggle').textContent = isPw ? 'Hide' : 'Show';
  });

  function updateCloudUI() {
    const dot = $('syncDotDesktop');
    const syncText = $('syncTextDesktop');
    const nameDesktop = $('accountNameDesktop');
    const avatarDesktop = $('accountAvatarDesktop');
    const cloudAvatar = $('cloudAvatar');
    const cloudBadge = $('cloudSyncBadge');
    const cloudEmail = $('cloudAccountEmail');
    const cloudHint = $('cloudAccountHint');
    const openLoginBtn = $('openLoginBtn');
    const syncNowBtn = $('syncNowBtn');
    const signOutBtn = $('signOutBtn');

    const statusLabel = syncStatus === 'synced' ? 'Synced live' : syncStatus === 'syncing' ? 'Syncing...' : 'Local only';
    dot.className = `sync-dot ${syncStatus}`;
    syncText.textContent = statusLabel;
    cloudBadge.textContent = statusLabel;
    cloudBadge.className = `stat-pill ${syncStatus === 'synced' ? 'teal' : ''}`;

    if (currentUser) {
      const email = currentUser.email || 'Signed-in user';
      const displayName = (currentUser.user_metadata && (currentUser.user_metadata.full_name || currentUser.user_metadata.name)) || email;
      const avatarUrl = currentUser.user_metadata && (currentUser.user_metadata.avatar_url || currentUser.user_metadata.picture);
      const initial = (displayName[0] || 'G').toUpperCase();

      nameDesktop.textContent = displayName;
      cloudEmail.textContent = email;
      cloudHint.textContent = hasCloudConfig() ? 'Phone & laptop sync automatically when online.' : 'Cloud paused — check Supabase settings.';
      const avatarHtml = avatarUrl ? `<img src="${escapeHtml(avatarUrl)}" alt="" referrerpolicy="no-referrer" />` : escapeHtml(initial);
      avatarDesktop.innerHTML = avatarHtml;
      cloudAvatar.innerHTML = avatarHtml;

      openLoginBtn.hidden = true;
      syncNowBtn.hidden = false;
      signOutBtn.hidden = false;
    } else {
      nameDesktop.textContent = 'Sign in with Gmail';
      cloudEmail.textContent = 'Not signed in';
      cloudHint.textContent = hasCloudConfig()
        ? 'Sign in with Google or Gmail to sync across devices.'
        : 'Connect Supabase below, then sign in with Gmail / Google.';
      avatarDesktop.textContent = 'G';
      cloudAvatar.textContent = 'G';

      openLoginBtn.hidden = false;
      syncNowBtn.hidden = true;
      signOutBtn.hidden = true;
    }
  }

  function mergeRemoteState(remote) {
    if (!remote || typeof remote !== 'object') return;
    const base = defaultState();
    state = {
      expenses: Array.isArray(remote.expenses) ? remote.expenses : [],
      meals: Array.isArray(remote.meals) ? remote.meals : [],
      notes: Array.isArray(remote.notes) ? remote.notes : [],
      goals: Array.isArray(remote.goals) ? remote.goals : [],
      water: remote.water && typeof remote.water === 'object' ? remote.water : {},
      presets: Array.isArray(remote.presets) ? remote.presets : base.presets,
      reminders: Array.isArray(remote.reminders) ? remote.reminders : base.reminders,
      settings: { ...base.settings, ...(remote.settings || {}) },
      firedReminders: remote.firedReminders && typeof remote.firedReminders === 'object' ? remote.firedReminders : {},
      dismissedReminders: remote.dismissedReminders && typeof remote.dismissedReminders === 'object' ? remote.dismissedReminders : {},
      updatedAt: remote.updatedAt || Date.now()
    };
    saveState(true);
    applyTheme();
    syncSettingsForm();
    renderAll();
  }

  async function pullFromCloud() {
    if (!supabaseClient || !currentUser) return;
    syncStatus = 'syncing';
    updateCloudUI();
    try {
      const { data, error } = await supabaseClient
        .from('user_dailylog')
        .select('state, updated_at')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        // First time syncing this account: upload current local data
        await pushToCloudNow();
        return;
      }

      const remoteUpdated = data.state && data.state.updatedAt ? Number(data.state.updatedAt) : new Date(data.updated_at).getTime();
      const localUpdated = Number(state.updatedAt || 0);
      const localHasData = state.expenses.length > 0 || state.meals.length > 0 || state.notes.length > 0 || state.goals.length > 0;

      if (remoteUpdated >= localUpdated || !localHasData) {
        mergeRemoteState(data.state);
      } else {
        await pushToCloudNow();
        return;
      }

      syncStatus = 'synced';
      updateCloudUI();
    } catch (err) {
      syncStatus = 'offline';
      updateCloudUI();
      showToast(`Sync issue: ${err.message || 'Check Supabase table'}`);
    }
  }

  async function pushToCloudNow() {
    if (!supabaseClient || !currentUser) return;
    syncStatus = 'syncing';
    updateCloudUI();
    try {
      const { error } = await supabaseClient
        .from('user_dailylog')
        .upsert({
          user_id: currentUser.id,
          state,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });
      if (error) throw error;
      syncStatus = 'synced';
      updateCloudUI();
    } catch {
      syncStatus = 'offline';
      updateCloudUI();
    }
  }

  function scheduleCloudPush() {
    if (!supabaseClient || !currentUser) return;
    clearTimeout(cloudPushTimer);
    syncStatus = 'syncing';
    updateCloudUI();
    cloudPushTimer = setTimeout(() => {
      pushToCloudNow();
    }, 700);
  }

  function subscribeRealtime() {
    if (!supabaseClient || !currentUser) return;
    if (realtimeChannel) {
      supabaseClient.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
    realtimeChannel = supabaseClient
      .channel(`dailylog-${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_dailylog', filter: `user_id=eq.${currentUser.id}` },
        (payload) => {
          const next = payload.new && payload.new.state;
          if (!next) return;
          if (Number(next.updatedAt || 0) > Number(state.updatedAt || 0)) {
            mergeRemoteState(next);
            syncStatus = 'synced';
            updateCloudUI();
          }
        }
      )
      .subscribe();
  }

  async function initSupabase() {
    const cfg = getCloudConfig();
    if (!cfg.url || !cfg.key) {
      supabaseClient = null;
      currentUser = null;
      syncStatus = 'offline';
      updateCloudUI();
      if (localStorage.getItem(GUEST_MODE_KEY) !== '1') {
        showAuthOverlay();
      }
      return;
    }

    if (!window.supabase || !window.supabase.createClient) {
      syncStatus = 'offline';
      updateCloudUI();
      if (localStorage.getItem(GUEST_MODE_KEY) !== '1') {
        showAuthOverlay();
      }
      return;
    }

    try {
      supabaseClient = window.supabase.createClient(cfg.url, cfg.key);
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        const prevId = currentUser ? currentUser.id : null;
        currentUser = session ? session.user : null;
        updateCloudUI();
        if (currentUser && currentUser.id !== prevId) {
          localStorage.removeItem(GUEST_MODE_KEY);
          hideAuthOverlay();
          pullFromCloud().then(() => {
            if (!state.settings.onboardingDone) showOnboarding();
          });
          subscribeRealtime();
        } else if (!currentUser) {
          syncStatus = 'offline';
          if (realtimeChannel) {
            supabaseClient.removeChannel(realtimeChannel);
            realtimeChannel = null;
          }
          updateCloudUI();
        }
      });

      const { data } = await supabaseClient.auth.getSession();
      currentUser = data && data.session ? data.session.user : null;
      updateCloudUI();
      if (currentUser) {
        hideAuthOverlay();
        await pullFromCloud();
        subscribeRealtime();
      } else if (localStorage.getItem(GUEST_MODE_KEY) !== '1') {
        showAuthOverlay();
      }
    } catch {
      syncStatus = 'offline';
      updateCloudUI();
      showToast('Invalid Supabase URL or key.');
    }
  }

  $('googleLoginBtn').addEventListener('click', async () => {
    if (!supabaseClient) {
      setAuthMessage('Cloud sync is temporarily unavailable. Check your internet connection or continue offline.', 'error');
      return;
    }
    setAuthMessage('');
    $('googleLoginBtn').disabled = true;
    try {
      // Pre-check whether Google OAuth is enabled so we don't redirect into a raw 400 JSON page
      const cfg = getCloudConfig();
      const res = await fetch(`${cfg.url}/auth/v1/settings`, {
        headers: { apikey: cfg.key }
      });
      if (res.ok) {
        const authSettings = await res.json();
        if (authSettings && authSettings.external && authSettings.external.google === false) {
          setAuthMessage(
            'Google OAuth is not enabled in your Supabase project yet. Enable it in Supabase Dashboard → Authentication → Sign In / Providers → Google (add your Google Client ID & Secret), or sign in right below with your Gmail using Password or Magic Link.',
            'error'
          );
          $('googleLoginBtn').disabled = false;
          return;
        }
      }

      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      if (error) throw error;
    } catch (err) {
      setAuthMessage(err.message || 'Could not start Google sign-in. Make sure Google OAuth is enabled in Supabase.', 'error');
      $('googleLoginBtn').disabled = false;
    }
  });

  function friendlyAuthError(err) {
    const raw = (err && err.message) ? err.message : 'Authentication failed.';
    const lower = raw.toLowerCase();
    if (lower.includes('email not confirmed')) {
      return 'Your email is not confirmed yet. Open the link we sent to your Gmail (on this same laptop if using 127.0.0.1), then sign in again.';
    }
    if (lower.includes('invalid login credentials')) {
      return 'Wrong email or password. If you created this account with Google, click "Continue with Google" instead.';
    }
    if (lower.includes('invalid or has expired') || lower.includes('otp_expired')) {
      return 'That email link was already used or expired. If you already clicked it once, your account is confirmed — just sign in with your password.';
    }
    return raw;
  }

  $('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('authEmail').value.trim();
    const password = $('authPassword').value;

    if (!supabaseClient) {
      setAuthMessage('Cloud sync is temporarily unavailable. Check your internet connection or continue offline.', 'error');
      return;
    }
    if (!email) {
      setAuthMessage('Please enter your Gmail / email address.', 'error');
      return;
    }

    const isLocalhost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
    const localNote = isLocalhost ? ' (Testing on localhost: open this link on your laptop, not your phone.)' : '';

    const btn = $('authSubmitBtn');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Please wait...';
    setAuthMessage('');

    try {
      if (authMode === 'magic') {
        const { error } = await supabaseClient.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin + window.location.pathname }
        });
        if (error) throw error;
        setAuthMessage(`Magic sign-in link sent to ${email}.${localNote}`, 'success');
      } else if (authMode === 'signup') {
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        const { error } = await supabaseClient.auth.signUp({ email, password });
        if (error) throw error;
        setAuthMessage(`Account created! Check ${email} to confirm your address.${localNote}`, 'success');
      } else {
        if (!password) throw new Error('Please enter your password.');
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        hideAuthOverlay();
        showToast('Signed in & syncing...');
      }
    } catch (err) {
      setAuthMessage(friendlyAuthError(err), 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  });

  $('continueOfflineBtn').addEventListener('click', () => {
    localStorage.setItem(GUEST_MODE_KEY, '1');
    hideAuthOverlay();
    if (!state.settings.onboardingDone) showOnboarding();
    else showToast('Using DailyLog offline on this device');
  });

  $('accountPillDesktop').addEventListener('click', () => {
    if (currentUser) switchView('reminders');
    else showAuthOverlay();
  });

  $('accountBtnMobile').addEventListener('click', () => {
    if (currentUser) switchView('reminders');
    else showAuthOverlay();
  });

  $('openLoginBtn').addEventListener('click', showAuthOverlay);
  $('syncNowBtn').addEventListener('click', () => {
    pullFromCloud();
    showToast('Syncing with cloud...');
  });

  $('signOutBtn').addEventListener('click', async () => {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
    localStorage.setItem(GUEST_MODE_KEY, '1');
    currentUser = null;
    syncStatus = 'offline';
    updateCloudUI();
    showToast('Signed out (local data kept on this device)');
  });

  window.addEventListener('focus', () => {
    if (supabaseClient && currentUser) pullFromCloud();
  });

  // Init
  populateFoodDatalist();
  updateQtyUI();
  applyTheme();
  syncSettingsForm();
  $('activeDateInput').value = activeDate;
  $('expDate').value = activeDate;
  $('mealDate').value = activeDate;
  $('noteDate').value = activeDate;
  if (location.hash === '#protein') activeView = 'protein';
  switchView(activeView);
  checkDueReminders();
  setInterval(checkDueReminders, 20000);
  setAuthMode('signin');
  initSupabase();
})();
