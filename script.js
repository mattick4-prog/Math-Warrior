/* ---------------------------------------------------
   SECTION 1: CORE STATE + OPERATIONS + ROUND SETUP
--------------------------------------------------- */

const state = {
  // core
  operation: null,
  currentTable: 1,
  roundType: "normal",
  reviewTables: [],

  // problems
  problems: [],
  currentProblemIndex: 0,
  roundPerfect: true,

  // money / debt
  moneyTotal: 0,
  bankDebt: 0,
  mistakesThisRound: 0,
  lastMoneyChange: 0,
  lastDebtChange: 0,
  roundMoneyEarned: 0,
  roundDebtGained: 0,

  // animals
  roundAnimals: [],
  purchasedAnimals: [],
  foxCountThisRound: 0,
  lastAnimal: null,
  lastWasCorrect: false
};

const DEBT_CAP = -9999;

/* ---------------- ANIMAL META ---------------- */

const animalMeta = {
  chickBaby:   { name: "Duckling",   rarity: "common", type: "baby" },
  pigBaby:     { name: "Piglet",     rarity: "common", type: "baby" },
  cowBaby:     { name: "Calf",       rarity: "common", type: "baby" },
  horseBaby:   { name: "Foal",       rarity: "common", type: "baby" },
  goatBaby:    { name: "Baby Goat",  rarity: "common", type: "baby" },
  yetiBaby:    { name: "Baby Yeti",  rarity: "golden", type: "baby" },
  foxBaby:     { name: "Fox",        rarity: "common", type: "baby" },
  unicornBaby: { name: "Unicorn",    rarity: "rare",   type: "baby" },
  nessieBaby:  { name: "Loch Ness",  rarity: "rare",   type: "baby" }
};

const animalImages = {
  chickBaby:   "images/duckling.png",
  pigBaby:     "images/piglet.png",
  cowBaby:     "images/calf.png",
  horseBaby:   "images/foal.png",
  goatBaby:    "images/goat.png",
  yetiBaby:    "images/yeti.png",
  foxBaby:     "images/fox.png",
  unicornBaby: "images/unicorn.png",
  nessieBaby:  "images/lochNessBaby.png"
};

/* ---------------- SCREEN HELPERS ---------------- */

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function updateHeaderStats() {
  document.getElementById("header-money").textContent = `Money: $${state.moneyTotal}`;
  document.getElementById("header-debt").textContent = `Debt: $${Math.abs(state.bankDebt)}`;
  document.getElementById("header-table").textContent = `Table: ${state.currentTable}`;
}

/* ---------------- OPERATION SELECT -------------- */

function selectOperation(op) {
  state.operation = op;
  state.currentTable = 1;
  state.roundType = "normal";
  state.reviewTables = [];
  prepareRoundStart();
}

function goBackToOperationSelect() {
  showScreen("screen-operation-select");
}

/* ---------------- ROUND TYPE LOGIC -------------- */

function isReviewNeededAfterTable(table) {
  if (table === 2)  return [1, 2];
  if (table === 4)  return [1, 2, 3, 4];
  if (table === 6)  return [3, 4, 5, 6];
  if (table === 8)  return [5, 6, 7, 8];
  if (table === 10) return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  return null;
}

/* ---------------- ROUND START ------------------- */

function prepareRoundStart() {
  const opNames = {
    add: "Addition",
    sub: "Subtraction",
    mul: "Multiplication",
    div: "Division"
  };

  const titleEl = document.getElementById("round-start-title");
  const textEl  = document.getElementById("round-start-text");

  if (state.roundType === "normal") {
    titleEl.textContent = `${opNames[state.operation]} — Table ${state.currentTable}`;
    textEl.textContent  = `Get ready to practice ${opNames[state.operation].toLowerCase()} with table ${state.currentTable}!`;
  } else {
    titleEl.textContent = `${opNames[state.operation]} — Review Round`;
    textEl.textContent  = `Review tables: ${state.reviewTables.join(", ")}. Answer all correctly to move on!`;
  }

  showScreen("screen-round-start");
}

function startRound() {
  state.problems = generateProblemsForCurrentRound();
  state.currentProblemIndex = 0;
  state.roundPerfect = true;
  state.mistakesThisRound = 0;
  state.roundAnimals = [];
  state.foxCountThisRound = 0;
  state.lastMoneyChange = 0;
  state.lastDebtChange = 0;
  state.roundMoneyEarned = 0;
  state.roundDebtGained = 0;

  updateHeaderStats();
  showProblem();
}
/* ---------------------------------------------------
   SECTION 2: PROBLEMS + GREAT JOB + BABY POPUP + PASTURE
--------------------------------------------------- */

function showProblem() {
  const p = state.problems[state.currentProblemIndex];

  document.getElementById("problem-mode-tag").textContent =
    `Operation: ${state.operation.toUpperCase()}`;

  document.getElementById("problem-table").textContent =
    (state.roundType === "normal")
      ? `Table ${state.currentTable}`
      : `Review`;

  document.getElementById("problem-text").textContent = p.text;

  const input = document.getElementById("answer-input");
  input.value = "";
  document.getElementById("submit-answer-btn").disabled = true;

  showScreen("screen-problem");
}

function onAnswerInputChange() {
  const val = document.getElementById("answer-input").value;
  document.getElementById("submit-answer-btn").disabled = val === "";
}

function submitAnswer() {
  const p = state.problems[state.currentProblemIndex];
  const user = Number(document.getElementById("answer-input").value);

  if (user === p.answer) {
    handleCorrect(p);
  } else {
    handleIncorrect(p);
  }
}

function getMoneyForCorrect() {
  if (state.mistakesThisRound === 0) return randomInt(1, 100);
  if (state.mistakesThisRound === 1) return randomInt(1, 50);
  return randomInt(1, 10);
}

function getDebtForIncorrect() {
  return randomInt(1, 100);
}

function handleCorrect(problem) {
  state.lastWasCorrect = true;

  const money = getMoneyForCorrect();
  state.lastMoneyChange = money;
  state.lastDebtChange = 0;

  state.moneyTotal += money;
  state.roundMoneyEarned += money;

  const animal = generateAnimalForRound();
  state.roundAnimals.push(animal);
  state.lastAnimal = animal;

  if (animal.id === "foxBaby") {
    state.foxCountThisRound++;
  }

  showGreatJobScreen(animal, money);
}

function showGreatJobScreen(animal, money) {
  const meta = animalMeta[animal.id];

  document.getElementById("feedback-title").textContent = "Great Job!";
  document.getElementById("feedback-points").textContent = `You earned a ${meta.name}!`;
  document.getElementById("feedback-round-total").textContent = `You earned $${state.lastMoneyChange}!`;
  document.getElementById("feedback-debt").textContent = `Debt unchanged.`;

  showScreen("screen-feedback");
}

function handleIncorrect(problem) {
  state.lastWasCorrect = false;
  state.roundPerfect = false;
  state.mistakesThisRound++;

  const debt = getDebtForIncorrect();
  state.lastMoneyChange = 0;
  state.lastDebtChange = debt;

  state.bankDebt -= debt;
  state.roundDebtGained += debt;

  if (state.bankDebt < DEBT_CAP) {
    state.bankDebt = DEBT_CAP;
  }

  document.getElementById("feedback-title").textContent = "Oops!";
  document.getElementById("feedback-points").textContent = `That wasn't quite right.`;
  document.getElementById("feedback-round-total").textContent = `No money this time.`;
  document.getElementById("feedback-debt").textContent = `You gained $${debt} of debt.`;

  showScreen("screen-feedback");
}

function afterFeedback() {
  updateHeaderStats();

  if (state.lastWasCorrect) {
    showBabyPopup(state.lastAnimal);
  } else {
    endRound(false);
  }
}

/* ---------------- BABY POPUP --------------------- */

function showBabyPopup(animal) {
  const meta = animalMeta[animal.id];

  document.getElementById("baby-popup-img").src = animalImages[animal.id];
  document.getElementById("baby-popup-name").textContent = meta.name;
  document.getElementById("baby-popup-type").textContent =
    `${meta.rarity.toUpperCase()} — ${meta.type}`;
  document.getElementById("baby-popup-message").textContent =
    `You found a ${meta.name}!`;

  showScreen("screen-baby-popup");
}

function goToPastureFromBaby() {
  renderPasture("pasture-area", state.roundAnimals);
  showScreen("screen-pasture");
}

/* ---------------- PASTURE RENDER ----------------- */

function renderPasture(id, animals) {
  const area = document.getElementById(id);
  area.innerHTML = "";
  area.style.position = "relative";

  animals.forEach(a => {
    const wrapper = document.createElement("div");
    wrapper.className = "pasture-animal";

    const img = document.createElement("img");
    img.src = animalImages[a.id];
    img.className = "pasture-animal-img";

    wrapper.appendChild(img);
    area.appendChild(wrapper);

    startSmoothWander(wrapper);
  });
}
/* ---------------------------------------------------
   SECTION 3: WANDER + FOX + ROUND END + REVIEW + STORE + FARM
--------------------------------------------------- */

function startSmoothWander(el) {
  let x = randomInt(10, 80);
  let y = randomInt(10, 80);

  el.style.left = x + "%";
  el.style.top  = y + "%";

  function move() {
    const newX = randomInt(10, 80);
    const newY = randomInt(10, 80);

    el.style.transition = "left 2.5s ease-in-out, top 2.5s ease-in-out";
    el.style.left = newX + "%";
    el.style.top  = newY + "%";

    setTimeout(move, 2600);
  }

  setTimeout(move, 500);
}

function generateAnimalForRound() {
  const roll = Math.random();

  if (state.roundType === "review") {
    if (roll < 0.5) return { id: "chickBaby" };
    if (roll < 0.9) return { id: "pigBaby" };
    return { id: "foxBaby" };
  } else {
    if (roll < 0.05) return { id: "yetiBaby" };
    if (roll < 0.20) return { id: "cowBaby" };
    if (roll < 0.35) return { id: "horseBaby" };
    if (roll < 0.90) return { id: "chickBaby" };
    return { id: "foxBaby" };
  }
}

function nextProblem() {
  state.currentProblemIndex++;

  if (state.currentProblemIndex >= state.problems.length) {
    endRound(true);
  } else {
    showProblem();
  }
}

function handleFoxStealIfNeeded() {
  const foxes = state.roundAnimals.filter(a => a.id === "foxBaby").length;
  if (foxes < 2) return false;

  const nonFoxIndex = state.roundAnimals.findIndex(a => a.id !== "foxBaby");
  if (nonFoxIndex === -1) return false;

  const stolen = state.roundAnimals.splice(nonFoxIndex, 1)[0];

  document.getElementById("fox-popup-img").src = animalImages["foxBaby"];
  document.getElementById("fox-popup-text").textContent =
    `Oh no! The foxes sneaked in and stole your ${animalMeta[stolen.id].name}!`;

  showScreen("screen-fox-popup");
  return true;
}

function closeFoxPopup() {
  showSummaryScreen();
}

function endRound(completedAllCorrectSoFar) {
  if (!completedAllCorrectSoFar) {
    state.roundPerfect = false;
    showSummaryScreen();
    return;
  }

  state.roundPerfect = true;

  if (!handleFoxStealIfNeeded()) {
    showSummaryScreen();
  }
}

function showSummaryScreen() {
  const lastGain = state.lastMoneyChange;
  const lastDebt = state.lastDebtChange;

  const totalGain = state.roundMoneyEarned;
  const totalDebt = state.roundDebtGained;

  document.getElementById("summary-round-money").textContent =
    `Last question: you earned $${lastGain}.  |  Round total: $${totalGain}`;

  document.getElementById("summary-debt-change").textContent =
    lastDebt > 0
      ? `Last question: you gained $${lastDebt} of debt.  |  Round total: $${totalDebt}`
      : `No new debt from the last question.  |  Round total: $${totalDebt}`;

  document.getElementById("summary-missed-list").innerHTML = "";

  showScreen("screen-summary");
}

function afterFarmGoToRoundStart() {
  if (state.roundType === "review") {
    if (state.roundPerfect) {
      state.roundType = "normal";
      state.reviewTables = [];
      state.currentTable++;
      if (state.currentTable > 12) state.currentTable = 1;
    }
  } else {
    if (state.roundPerfect) {
      const review = isReviewNeededAfterTable(state.currentTable);
      if (review) {
        state.roundType = "review";
        state.reviewTables = review;
      } else {
        state.currentTable++;
        if (state.currentTable > 12) state.currentTable = 1;
      }
    }
  }

  prepareRoundStart();
  updateHeaderStats();
}

function showRoundPasture() {
  renderPasture("round-pasture-area", state.roundAnimals);
  showScreen("screen-round-pasture");
}

function goToPurchaseScreen() {
  document.getElementById("purchase-money").textContent = `$${state.moneyTotal}`;
  document.getElementById("purchase-debt").textContent  = `$${Math.abs(state.bankDebt)}`;

  const list = document.getElementById("purchase-list");
  list.innerHTML = "";

  const counts = {};
  state.roundAnimals.forEach(a => {
    if (a.id === "foxBaby") return;
    counts[a.id] = (counts[a.id] || 0) + 1;
  });

  Object.keys(counts).forEach(id => {
    const meta = animalMeta[id];
    const qty  = counts[id];
    const price = getStorePrice(meta.rarity);

    const card = document.createElement("div");
    card.className = "purchase-card";
    card.innerHTML = `
      <div><strong>${meta.name}</strong> (${meta.rarity})</div>
      <div>Found this round: ${qty}</div>
      <div>Price: $${price}</div>
    `;

    const actions = document.createElement("div");
    actions.className = "purchase-actions";

    const select = document.createElement("select");
    for (let i = 1; i <= qty; i++) {
      const opt = document.createElement("option");
      opt.value = i;
      opt.textContent = i;
      select.appendChild(opt);
    }

    const btn = document.createElement("button");
    btn.textContent = "Buy";
    btn.onclick = () => buyAnimal(id, price, Number(select.value));

    actions.appendChild(select);
    actions.appendChild(btn);
    card.appendChild(actions);
    list.appendChild(card);
  });

  showScreen("screen-purchase");
}

function getStorePrice(rarity) {
  if (rarity === "common") return randomInt(3, 6);
  if (rarity === "rare")   return randomInt(7, 12);
  if (rarity === "golden") return randomInt(15, 20);
  return 5;
}

function buyAnimal(id, price, qty) {
  const total = price * qty;
  if (state.moneyTotal < total) {
    showScreen("screen-insufficient-funds");
    return;
  }

  state.moneyTotal -= total;
  for (let i = 0; i < qty; i++) {
    state.purchasedAnimals.push({ id });
  }

  updateHeaderStats();
  goToPurchaseScreen();
}

function closeInsufficientFunds() {
  goToPurchaseScreen();
}

function showFarm() {
  const grid = document.getElementById("farm-animal-grid");
  grid.innerHTML = "";

  state.purchasedAnimals.forEach(a => {
    const meta = animalMeta[a.id];

    const card = document.createElement("div");
    card.className = "farm-card";
    card.innerHTML = `
      <img src="${animalImages[a.id]}" class="farm-img">
      <div>${meta.name}</div>
    `;
    grid.appendChild(card);
  });

  showScreen("screen-farm");
}
/* ---------------------------------------------------
   SECTION 4: PROBLEM GENERATION
   (10 SEQUENTIAL + 5 RANDOM PER TABLE)
--------------------------------------------------- */

function generateProblemsForCurrentRound() {
  const problems = [];

  // Determine which tables to use
  let tables;
  if (state.roundType === "normal") {
    tables = [state.currentTable];
  } else {
    tables = state.reviewTables;
  }

  tables.forEach(table => {
    // --- FIRST 10: SEQUENTIAL ---
    for (let b = 1; b <= 10; b++) {
      problems.push(makeProblem(state.operation, table, b));
    }

    // --- NEXT 5: RANDOM FROM SAME TABLE ---
    for (let i = 0; i < 5; i++) {
      const b = randomInt(1, 10);
      problems.push(makeProblem(state.operation, table, b));
    }
  });

  // Shuffle for variety
  return problems.sort(() => Math.random() - 0.5);
}

function makeProblem(op, a, b) {
  let text, answer;

  switch (op) {
    case "add":
      text = `${a} + ${b}`;
      answer = a + b;
      break;

    case "sub":
      text = `${a + b} - ${a}`;
      answer = b;
      break;

    case "mul":
      text = `${a} × ${b}`;
      answer = a * b;
      break;

    case "div":
      text = `${a * b} ÷ ${a}`;
      answer = b;
      break;
  }

  return { text, answer };
}

/* ---------------------------------------------------
   SECTION 5: UTILITIES
--------------------------------------------------- */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}