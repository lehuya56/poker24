import qrcode from "qrcode-generator";
import localSolutions from "./solutions.json";
import { analyticsEnabled, initAnalytics, track } from "./analytics.js";

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------
let soundMuted = false;
try {
  soundMuted = localStorage.getItem("poker24.muted") === "1";
} catch (e) {
  /* storage can be unavailable (private mode) */
}

function playSound(src) {
  if (soundMuted) return;
  try {
    const audio = new Audio(src);
    audio.volume = 0.7;
    const played = audio.play();
    if (played && typeof played.catch === "function") {
      played.catch(() => {}); // autoplay can be blocked until a user gesture
    }
  } catch (e) {
    /* audio is a nice-to-have, never break the game */
  }
}

// ---------------------------------------------------------------------------
// Stats (persisted locally, never leaves the device)
// ---------------------------------------------------------------------------
const STATS_KEY = "poker24.stats";
const defaultStats = { games: 0, solved: 0, streak: 0, best: null };

function loadStats() {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...defaultStats };
    const parsed = JSON.parse(raw);
    return { ...defaultStats, ...parsed };
  } catch (e) {
    return { ...defaultStats };
  }
}

function saveStats() {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    /* ignore */
  }
}

const stats = loadStats();
let roundToken = 0;
let roundSolved = false;
let roundRevealed = false;
let lastResult = null;

// ---------------------------------------------------------------------------
// Expression evaluation (used to check the player's answer)
// ---------------------------------------------------------------------------
function formatNumber(value) {
  if (!isFinite(value)) return String(value);
  const rounded = Math.round(value * 1e6) / 1e6;
  return String(rounded);
}

function evaluateTokens(tokens) {
  let pos = 0;

  function peek() {
    return tokens[pos];
  }
  function parseExpression() {
    let value = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = tokens[pos++];
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }
  function parseTerm() {
    let value = parseFactor();
    while (peek() === "*" || peek() === "/") {
      const op = tokens[pos++];
      const right = parseFactor();
      value = op === "*" ? value * right : value / right;
    }
    return value;
  }
  function parseFactor() {
    const token = tokens[pos];
    if (token === "(") {
      pos++;
      const value = parseExpression();
      if (tokens[pos] !== ")") throw new Error("Unclosed parenthesis");
      pos++;
      return value;
    }
    if (typeof token === "number") {
      pos++;
      return token;
    }
    throw new Error("Unexpected token: " + token);
  }

  try {
    const result = parseExpression();
    if (pos !== tokens.length) return null;
    return result;
  } catch (e) {
    return null;
  }
}

function formatExpression(tokens) {
  if (!tokens || !tokens.length) return "";
  const symbols = { "-": "−", "*": "×", "/": "÷" };
  return tokens
    .map((token) => {
      if (typeof token === "number") return formatNumber(token);
      return symbols[token] || String(token);
    })
    .join(" ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")");
}

function renderSteps() {
  const el = document.getElementById("steps");
  if (!el) return;
  if (!stepHistory.length) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.hidden = false;
  el.textContent = stepHistory
    .map((step) => `${step.expression} = ${formatNumber(step.result)}`)
    .join("  →  ");
}

// cordova start
var app = {
  // Application Constructor
  initialize: function() {
    document.addEventListener(
      "deviceready",
      this.onDeviceReady.bind(this),
      false
    );
  },

  // deviceready Event Handler
  //
  // Bind any cordova events here. Common events are:
  // 'pause', 'resume', etc.
  onDeviceReady: function() {
    this.receivedEvent("deviceready");
  },

  // Update DOM on a Received Event
  receivedEvent: function(id) {
    var parentElement = document.getElementById(id);
    var listeningElement = parentElement.querySelector(".listening");
    var receivedElement = parentElement.querySelector(".received");

    listeningElement.setAttribute("style", "display:none;");
    receivedElement.setAttribute("style", "display:block;");

    console.log("Received Event: " + id);
  }
};

app.initialize();
// cordova end

function reset() {
  document.getElementById("priority1").src = "img/openprior.png";
  document.getElementById("result").value = "";
  let x = document.getElementById("slogan");
  x.style.color = "#5fe43f";
  x.innerHTML = "In Math We Trust!";
  nmbrArray = [];
  tempStor = [];
  nRecord = [];
  equitionArray = [];
  equitionElement = [];
  displayTokens = [];
  stepHistory = [];
  renderSteps();
  // oringinalNmbArray = [];
  imageArray = [];
  oringinalNmbArray = [];
  cardsOnTable = [];
  flag = false;
  flag2 = 0;
  cResult = "";
}

// the following is to match nd findout the equition
var findOut = {
  equitionArray: localSolutions.findOut.equitionArray,
  numberArray: localSolutions.findOut.numberArray,
  sortNumbers(oringinalNmbArray) {
    var a = oringinalNmbArray;
    if (a[0] < a[3]) {
      var z = a[0];
      a[0] = a[3];
      a[3] = z;
    }
    if (a[1] < a[2]) {
      z = a[2];
      a[2] = a[1];
      a[1] = z;
    }
    if (a[0] < a[1]) {
      z = a[0];
      a[0] = a[1];
      a[1] = z;
    }

    if (a[2] < a[3]) {
      z = a[3];
      a[3] = a[2];
      a[2] = z;
    }
    if (a[1] < a[2]) {
      z = a[2];
      a[2] = a[1];
      a[1] = z;
    }
    return a;
  }
}; // end of findOut object
// var { Timer } = require('lib/easytimer/dist/easytimer.min.js')

let cResult = "";
let iRecord = [];
let nRecord = [];
let nmbrArray = [];
let oringinalNmbArray = [];
let equitionElement = [];
let equitionArray = [];
let tempStor = [];
let displayTokens = [];
let stepHistory = [];
let imageArray = [];
let k = 0;
let cardsOnTable = [];
let pokeArray = [];
let flag = true;
let flag1 = 1;
let flag2 = 0;
let cardNumber = ["cardOne", "cardTwo", "cardThree", "cardFour"];
let cardOrder = ["firstCard", "secondCard", "thirdCard", "fourthCard"];
let className = [
  "cardClass animated flipInY",
  "cardClass animated flipInY delay-1s",
  "cardClass animated flipInY delay-2s",
  "cardClass animated flipInY delay-3s"
];
let attractInterval = null;
let idleTimeout = null;
let attracting = false;
pokeMake();

function pokeMake() {
  let pokeImg = ["img/dimond", "img/spade", "img/heart", "img/club"];
  let poke;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 13; j++) {
      let image = pokeImg[i] + (j + 1) + ".png";
      let value = j + 1;
      let faceup = false;
      poke = {
        image: image,
        value: value,
        faceup: faceup
      };
      pokeArray[pokeArray.length] = poke;
    }
  }
  return pokeArray;
} // end of making cards function

function preShow(tempArray) {
  let pokeImg = ["img/dimond", "img/spade", "img/heart", "img/club"];
  let imageArray = [];
  let image;
  for (let m = 0; m < 4; m++) {
    image = document.getElementById(cardNumber[m]);
    image.className = "";
  }
  for (let m = 0; m < 4; m++) {
    let i = Math.floor(Math.random() * 4);
    imageArray[m] = pokeImg[i] + tempArray[m] + ".png";
    setTimeout(function() {
      image = document.getElementById(cardNumber[m]);
      image.className = className[m];
      image.src = imageArray[m];
    }, 80);
  }
}

const ATTRACT_FIRST_DELAY = 10000;
const ATTRACT_IDLE_DELAY = 90000;
const ATTRACT_DEMO_INTERVAL = 30000;
const START_PROMPT = "▶ START Game";

function showDemoHand() {
  const m = Math.floor(Math.random() * findOut.numberArray.length);
  const tempArray = findOut.numberArray[m];
  preShow(tempArray);
  const solution = robertKnow(tempArray);
  if (solution) {
    const result = document.getElementById("result");
    result.classList.remove("prompt");
    result.removeAttribute("title");
    result.value = solution;
  }
}

function startAttract() {
  if (attracting) return;
  attracting = true;
  clearInterval(attractInterval);
  clearInterval(interval);
  setTimerDisplay(0);
  reset();
  flag = true;
  showDemoHand();
  attractInterval = setInterval(showDemoHand, ATTRACT_DEMO_INTERVAL);
}

function stopAttract() {
  if (attractInterval) {
    clearInterval(attractInterval);
    attractInterval = null;
  }
  if (attracting) {
    attracting = false;
    reset();
    cardNumber.forEach(function (id) {
      const image = document.getElementById(id);
      if (image) {
        image.src = "img/back.png";
        image.className = "cardClass";
      }
    });
    const result = document.getElementById("result");
    result.value = START_PROMPT;
    result.classList.add("prompt");
    result.title = "Click to start a hand";
  }
}

// Never wipe a hand the player has started working on.
function canStartAttract() {
  return (
    flag1 !== START ||
    (displayTokens.length === 0 && flag2 === 0 && !roundSolved)
  );
}

function scheduleIdleAttract(delay) {
  clearTimeout(idleTimeout);
  idleTimeout = setTimeout(
    function() {
      if (canStartAttract()) startAttract();
    },
    delay == null ? ATTRACT_IDLE_DELAY : delay
  );
}

function noteActivity() {
  scheduleIdleAttract();
  if (attracting) stopAttract();
}

function robertKnow(oringinalNmbArray) {
  // let noResult = 'No solution for this!'
  // var showUp = document.getElementById('result')
  let [a0, a1, a2, a3] = findOut.sortNumbers(oringinalNmbArray);
  for (var i = 0; i < findOut.numberArray.length; i++) {
    let [b0, b1, b2, b3] = findOut.sortNumbers(findOut.numberArray[i]);

    if (a0 === b0 && a1 === b1 && a2 === b2 && a3 === b3) {
      cResult = findOut.equitionArray[i];
    }
  }
  return cResult;
} // robertKnow end here

let timeUsed = 0;
let gameYouPlay = 0;
let timesYouGot = 0;
let yourScor = 0;
const START = 2;
let interval;
let pNum;

function start(isAuto) {
  let image;
  stopAttract();
  roundToken++;
  const token = roundToken;
  roundSolved = false;
  roundRevealed = false;
  reset();
  clearInterval(interval);
  scheduleIdleAttract();
  const result = document.getElementById("result");
  result.classList.remove("prompt");
  result.removeAttribute("title");
  document.getElementById("rank").textContent = "";
  setTimerDisplay(0);

  wait(0);
  flag = false;
  flag1 = START;
  playSound("audio/shuffling-cards-1.mp3");

  setTimeout(function() {
    if (token !== roundToken) return;
    for (let i = 0; i < 4; i++) {
      image = document.getElementById(cardNumber[i]);
      image.className = "";
      document.getElementById("slogan").className = "";
      playSound("audio/click.wav");
    }
  }, 900);
  setTimeout(function() {
    if (token !== roundToken) return;
    let m = Math.floor(Math.random() * 1466);
    let tempArray = findOut.numberArray[m];
    for (let i = 0; i < 4; i++) {
      let card = cardDealed(tempArray, i);
      document.getElementById("slogan").className = "animated rotateIn";
      image = document.getElementById(cardNumber[i]);
      image.className = className[i];
      image.src = card.image;
      nmbrArray[i] = card.value;
      document.getElementById(cardOrder[i]).value = nmbrArray[i];
      playSound("audio/click.wav");
    }
    oringinalNmbArray = nmbrArray;
    robertKnow(oringinalNmbArray);
    if (cResult) {
      gameYouPlay++;
    }
    stats.games++;
    saveStats();
    renderStats();
    track("hand_started", { auto: isAuto ? 1 : 0 });
  }, 1000);
}

// function cardDealed(m) {
// if (m === 0) {
//   iRecord = [];
// }
// let i = Math.floor(Math.random() * 52);
// let j = 1;
// iRecord[m] = i;
// for (j = 0; j < m; j++) {
//   if (iRecord[j] === i) {
//     iRecord.pop();
//     i = Math.floor(Math.random() * 52);
//     j = 0;
//     iRecord.push(i);
//   }
// }
function cardDealed(temp, i) {
  let image;
  let pokeImg = ["img/dimond", "img/spade", "img/heart", "img/club"];

  image = pokeImg[i] + temp[i] + ".png";
  pokeArray[i] = cardsOnTable[i] = {
    image: image,
    value: temp[i],
    faceup: true
  };
  return pokeArray[i];
}
// card select for calculate
let nmbrSelect = function(num) {
  const last = equitionElement[equitionElement.length - 1];
  if (isNum(last) || last === ")") {
    playSound("audio/button-click.mp3");
    return;
  }
  playSound("audio/click.wav");
  pNum = num;
  flag = false;
  if (flag2 === 4) {
    flag2 = 0;
  }
  if (cardsOnTable.length === 0) {
    return;
  }
  if (cardsOnTable[num].faceup) {
    flag2++;
    let image = document.getElementById(cardNumber[num]);
    image.src = "img/back.png";
    cardsOnTable[num].faceup = false;
    nRecord[nRecord.length] = cardsOnTable[num].value;
    //  nRecord.push(cardsOnTable[num].value)
    inputColect(cardsOnTable[num].value);
    //  inputColect(nmbrArray[num])
  } else {
    flag2--;
    tempStor = [];
    document.getElementById(cardOrder[num]).value = cardsOnTable[num].value;
    image = document.getElementById(cardNumber[num]);
    image.src = cardsOnTable[num].image;
    inputRemove();
    cardsOnTable[num].faceup = true;
  }
};

// use: if (isOperator("*")) { console.log "is operator" }
function isOperator(click) {
  // click = toString(click);
  if (typeof click === "string" && click.match(/[*()/\-+=]/g)) {
    return true;
  } else {
    return false; // return !!click.match(/[*()/\-+=]/g);
  }
}
function isNum(click) {
  click = "" + click;
  if (click.match(/[0-9]/g)) {
    return true;
  } else {
    return false; // return !!click.match(/[*()/\-+=]/g);
  }
}
function isBinaryOperator(click) {
  return click === "+" || click === "-" || click === "*" || click === "/";
}
// Parentheses button: open a group, or close it when the expression is ready.
function priorUsed() {
  playSound("audio/click.wav");
  const last = equitionElement[equitionElement.length - 1];
  if (isNum(last) || last === ")") {
    inputColect(")");
  } else {
    inputColect("(");
  }
}

function updateParenIcon() {
  const image = document.getElementById("priority1");
  if (!image) return;
  const last = equitionElement[equitionElement.length - 1];
  const open = equitionElement.filter((token) => token === "(").length;
  const close = equitionElement.filter((token) => token === ")").length;
  const canClose = open > close && (isNum(last) || last === ")");
  image.src = canClose ? "img/closeprior.png" : "img/openprior.png";
  const button = document.getElementById("priority");
  if (button) {
    button.setAttribute(
      "aria-label",
      canClose ? "Close parenthesis" : "Open parenthesis"
    );
  }
} // end of priorUsed()

function inputColect(clicked, internal) {
  if (clicked === "=") {
    checkAnswer();
    return;
  }
  if (clicked === ")") {
    const open = equitionElement.filter((token) => token === "(").length;
    const close = equitionElement.filter((token) => token === ")").length;
    const last = equitionElement[equitionElement.length - 1];
    if (open <= close || !(isNum(last) || last === ")")) {
      playSound("audio/button-click.mp3");
      return;
    }
  }
  if (
    isBinaryOperator(equitionElement[equitionElement.length - 1]) &&
    clicked !== "(" &&
    clicked !== ")" &&
    clicked !== "=" &&
    isBinaryOperator(clicked)
  ) {
    equitionElement.pop();
    nRecord.pop();
    if (!internal) displayTokens.pop();
  }
  if (clicked !== "(" && clicked !== ")") {
    if (
      isBinaryOperator(clicked) &&
      (isBinaryOperator(equitionElement[equitionElement.length - 1]) ||
        equitionElement[equitionElement.length - 1] === "(")
    ) {
      playSound("audio/button-click.mp3");
      return;
    }
  }
  if (
    clicked === "(" &&
    (isNum(equitionElement[equitionElement.length - 1]) ||
      equitionElement[equitionElement.length - 1] === ")")
  ) {
    playSound("audio/button-click.mp3");
    return;
  }
  flag1 = START;
  if (isOperator(clicked)) {
    if (!equitionElement.length && clicked !== "(") {
      playSound("audio/button-click.mp3");
      return;
    }
    playSound("audio/click.wav");
    nRecord.push(clicked);
  }

  if (!internal) displayTokens.push(clicked);
  equitionElement[equitionElement.length] = clicked;
  if (!internal) {
    document.getElementById("result").value =
      formatExpression(displayTokens) || equitionElement.join(" ");
    updateParenIcon();
  }
} // function inputColect end here

// Evaluate the current expression when the player presses "=".
// With fewer than four cards used, a valid calculation becomes an intermediate
// step: its result replaces the expression and can be used in the next step.
function checkAnswer() {
  const rank = document.getElementById("rank");
  if (equitionElement.length < 1) {
    playSound("audio/button-click.mp3");
    return;
  }

  const hasOperator = equitionElement.some((token) => isBinaryOperator(token));
  if (!hasOperator || equitionElement.length < 3) {
    playSound("audio/button-click.mp3");
    if (equitionElement.length) {
      rank.textContent = "Add another number and operator, then press =";
    }
    return;
  }

  const value = evaluateTokens(equitionElement);
  if (value === null) {
    playSound("audio/button-click.mp3");
    rank.textContent = "That expression isn't finished";
    return;
  }

  const shown = formatNumber(value);
  const usedAllCards = flag2 === 4;
  const expression = formatExpression(equitionElement);

  if (!usedAllCards) {
    if (!Number.isFinite(value)) {
      playSound("audio/button-click.mp3");
      rank.textContent = "That step isn't a finite number";
      return;
    }

    stepHistory.push({ expression, result: value });
    renderSteps();

    equitionElement = [value];
    displayTokens = [value];
    tempStor = [];
    document.getElementById("result").value = shown;
    updateParenIcon();
    playSound("audio/button-click.mp3");
    rank.textContent =
      "Step " + stepHistory.length + ": " + expression + " = " + shown;
    return;
  }

  if (!roundRevealed && Math.abs(value - 24) < 1e-9) {
    uGotIt();
    return;
  }

  document.getElementById("result").value = expression + " = " + shown;

  if (Math.abs(value - 24) < 1e-9) {
    rank.textContent = "= 24 · reveal was used, try the next hand";
  } else {
    rank.textContent = "= " + shown + " · not 24 yet";
  }
  playSound("audio/button-click.mp3");
}

function calculate(input) {
  input = input.join("");
  let output;
  for (let i = 0, n = f.ooo.length; i < n; i++) {
    // Regular Expression to look for operators between floating numbers or integers
    let re = new RegExp(
      "(-?\\d+\\.?\\d*)([\\" + f.ooo[i].join("\\") + "])(-?\\d+\\.?\\d*)"
    );
    re.lastIndex = 0; // take precautions and reset re starting pos

    // Loop while there is still calculation for level of precedence    while (re.test(input)) {
    while (re.test(input)) {
      output = _calculate(RegExp.$1, RegExp.$2, RegExp.$3);

      if (isNaN(output) || !isFinite(output)) {
        return output;
        // exit early if not a number
      }
      input = input.replace(re, output);
      // if (flag2 < 4) {
      // }
      equitionElement = [];
      inputColect(output, true);
    }
  }
  // return output;
  function _calculate(a, op, b) {
    a = a * 1;
    b = b * 1;
    switch (op) {
      case f.add:
        return a + b;
      case f.sub:
        return a - b;
      case f.div:
        return a / b;
      case f.mlt:
        return a * b;
      case f.mod:
        return a % b;
      case f.exp:
        return Math.pow(a, b);
      default:
        return null;
    }
  }
  return output;
} // calculation end

function inputRemove() {
  equitionArray = [];
  equitionElement = [];
  displayTokens = [];
  stepHistory = [];
  renderSteps();
  nRecord = [];
  document.getElementById("priority1").src = "img/openprior.png";
  document.getElementById("result").value = equitionElement;
  document.getElementById("rank").textContent = "";
  for (let m = 0; m < 4; m++) {
    document.getElementById(cardNumber[m]).src = cardsOnTable[m].image;
    cardsOnTable[m].faceup = true;
    flag2 = 0;
  }
}

function reDo() {
  window.location.reload();
}
// the following defined for calculation
var f = {
  add: "+",
  sub: "-",
  div: "/",
  mlt: "*",
  mod: "%",
  exp: "^"
};
f.ooo = [[[f.mlt], [f.div], [f.mod], [f.exp]], [[f.add], [f.sub]]];
// src = 'lib/easytimer/dist/easytimer.min.js'
// let timerInstance = new easytimer.Timer()
// do it when solution is 24
// let rank = "yourScor";
let yourName = "YOU";
function uGotIt() {
  if (roundSolved) return;
  roundSolved = true;
  clearInterval(interval);
  let timeOnFinish = timer;
  timesYouGot++;
  timeUsed = timeUsed + timeOnFinish;
  stats.solved++;
  stats.streak++;
  if (stats.best === null || timeOnFinish < stats.best) {
    stats.best = timeOnFinish;
  }
  saveStats();
  renderStats();
  track("hand_solved", {
    seconds: timeOnFinish,
    streak: stats.streak
  });

  const rank = document.getElementById("rank");
  rank.textContent = "Solved in " + timeOnFinish + "s";
  if (stats.streak > 1) {
    rank.textContent += " · 🔥 " + stats.streak;
  }
  lastResult = { seconds: timeOnFinish, streak: stats.streak };
  if (shareBtn) shareBtn.hidden = false;

  playSound("audio/instrument1.mp3");
  document.getElementById("result").value =
    formatExpression(displayTokens) + " = 24";
  const x = document.getElementById("slogan");
  x.style.color = "white";
  x.innerHTML = stats.streak >= 3 ? "On fire!!" : "Awesome!!";

  // Roll straight into the next hand so the game keeps a nice rhythm.
  const token = roundToken;
  setTimeout(function() {
    if (token === roundToken) start(true);
  }, 2600);
}

function reArray(nRecord) {
  // console.log(nRecord);
  let n = nRecord.length;
  for (k = 0; k < n; k++) {
    if (nRecord[k + 1]) {
      if (nRecord[k] === "=" && (nRecord[k + 1] === "*" || "/")) {
        if (typeof equitionArray !== "string") {
          equitionArray.unshift("(");
          // k++
          equitionArray.push(")");
        } else {
          equitionArray = "(" + equitionArray + ")";
        }
      } else {
        equitionArray[equitionArray.length] = nRecord[k];
      }
    }
    if (k + 1 === n && nRecord[k] !== "=") {
      // if (k === n && nRecord[k] !== "=") {
      // equitionArray.push(nRecord[k]);
      equitionArray[equitionArray.length] = nRecord[k];
    }
  }
  if (typeof equitionArray !== "string") {
    equitionArray = equitionArray.join("");
    // equitionArray = equitionArray + " = 24";
  }
  equitionArray = equitionArray + " = 24";
  equitionElement = equitionArray;
  return equitionArray;
}

// var timer = new Timer()
// timer.start()
// console.log()
// timer.addEventListener('secondsUpdated', function (e) {
//   $('#basicUsage').html(timer.getTimeValues().toString())
// })

let pauseFlag = false;
let temp;
let timer;
let showTime = "00:00:00";

function setTimerDisplay(seconds) {
  const total = Math.max(0, Math.floor(seconds) || 0);
  const second = total % 60;
  const min = Math.floor(total / 60) % 60;
  const hour = Math.floor(total / 3600) % 24;
  showTime =
    ("0" + hour).slice(-2) +
    ":" +
    ("0" + min).slice(-2) +
    ":" +
    ("0" + second).slice(-2);
  const el = document.getElementById("value");
  if (el) el.textContent = showTime;
}

function pause() {
  if (pauseFlag) {
    pauseFlag = false;
  } else {
    pauseFlag = true;
  }
  wait(timer);
}

function wait(t) {
  timer = t;
  interval = setInterval(function() {
    timer++;
    setTimerDisplay(timer);
    if (pauseFlag === true) {
      clearInterval(interval);
    }
  }, 1000);
}

function instruction() {
  if (roundSolved) return;
  playSound("audio/computerWork.mp3");
  let solution;
  if (flag) {
    // Idle attract mode: show a random worked example.
    const i = Math.floor(Math.random() * findOut.numberArray.length);
    solution = robertKnow(findOut.numberArray[i]);
  } else {
    if (!oringinalNmbArray || oringinalNmbArray.length < 4) return;
    solution = robertKnow(oringinalNmbArray);
    roundRevealed = true;
    track("solution_revealed", {
      cards: oringinalNmbArray.join("-"),
      seconds: timer
    });
    if (stats.streak !== 0) {
      stats.streak = 0;
      saveStats();
      renderStats();
    }
  }
  if (!solution) solution = "No solution for this hand";
  document.getElementById("result").value = solution;
  document.getElementById("rank").textContent = flag
    ? "Example solution"
    : "Solution revealed";
}

// Expose functions to global scope for inline onclick handlers in HTML
window.start = start;
window.reDo = reDo;
window.nmbrSelect = nmbrSelect;
window.inputColect = inputColect;
window.inputRemove = inputRemove;
window.priorUsed = priorUsed;
window.instruction = instruction;

// ---------------------------------------------------------------------------
// UI: player guide, sound toggle, stats and keyboard shortcuts
// ---------------------------------------------------------------------------
const guideModal = document.getElementById("guideModal");
const guideBtn = document.getElementById("guideBtn");
const guideClose = document.getElementById("guideClose");
const soundBtn = document.getElementById("soundBtn");
const shareBtn = document.getElementById("shareBtn");
const installModal = document.getElementById("installModal");
const installBtn = document.getElementById("installBtn");
const installClose = document.getElementById("installClose");
const installNow = document.getElementById("installNow");
const qrImage = document.getElementById("qrImage");
const qrUrl = document.getElementById("qrUrl");
const qrNote = document.getElementById("qrNote");
const resultInput = document.getElementById("result");
let installPrompt = null;
let qrRenderedFor = "";

function renderStats() {
  const games = document.getElementById("statGames");
  if (!games) return;
  games.textContent = stats.games;
  document.getElementById("statSolved").textContent = stats.solved;
  document.getElementById("statStreak").textContent = stats.streak;
  document.getElementById("statBest").textContent =
    stats.best === null ? "—" : stats.best + "s";
}

function updateSoundButton() {
  if (!soundBtn) return;
  const onIcon = soundBtn.querySelector(".sound-on");
  const offIcon = soundBtn.querySelector(".sound-off");
  if (onIcon) onIcon.hidden = soundMuted;
  if (offIcon) offIcon.hidden = !soundMuted;
  const label = soundMuted ? "Turn sound on" : "Mute sound";
  soundBtn.setAttribute("aria-label", label);
  soundBtn.title = label;
}

function openGuide() {
  track("guide_opened");
  renderStats();
  guideModal.hidden = false;
  document.body.classList.add("modal-open");
  if (guideClose) guideClose.focus();
}

function closeGuide() {
  guideModal.hidden = true;
  document.body.classList.remove("modal-open");
  if (guideBtn) guideBtn.focus();
}

if (guideBtn) guideBtn.addEventListener("click", openGuide);
if (guideClose) guideClose.addEventListener("click", closeGuide);
const guidePlay = document.getElementById("guidePlay");
if (guidePlay) {
  guidePlay.addEventListener("click", () => {
    closeGuide();
    start();
    const result = document.getElementById("result");
    if (result) result.focus({ preventScroll: true });
  });
}
if (guideModal) {
  guideModal.addEventListener("click", (event) => {
    if (event.target === guideModal) closeGuide();
  });
}

// ---------------------------------------------------------------------------
// Share result
// ---------------------------------------------------------------------------
function flashRank(message) {
  const rank = document.getElementById("rank");
  if (!rank) return;
  const previous = rank.textContent;
  rank.textContent = message;
  window.setTimeout(function () {
    if (rank.textContent === message) rank.textContent = previous;
  }, 2200);
}

async function shareResult() {
  if (!lastResult) return;
  const url = shareUrl();
  const streakText =
    lastResult.streak > 1
      ? " with a " + lastResult.streak + "-hand streak 🔥"
      : "";
  const text =
    "I solved Poker 24 in " +
    lastResult.seconds +
    "s" +
    streakText +
    "! Can you beat me? A free game by iCoolPON.";
  const payload = text + " " + url;

  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "Poker 24 by iCoolPON", text, url });
      track("result_shared", { method: "native" });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(payload);
      track("result_shared", { method: "clipboard" });
      flashRank("Result copied!");
      return;
    }
  } catch (e) {
    /* fall through to prompt */
  }

  window.prompt("Copy your Poker 24 result:", payload);
  track("result_shared", { method: "prompt" });
}

if (shareBtn) shareBtn.addEventListener("click", shareResult);

// ---------------------------------------------------------------------------
// Install app (PWA) guide with a QR code for the current page
// ---------------------------------------------------------------------------
function shareUrl() {
  const url = new URL(window.location.href);
  url.hash = "";
  url.search = "";
  return url.href;
}

function renderQr() {
  if (!qrImage) return;
  const url = shareUrl();
  if (qrRenderedFor === url) return;
  try {
    const code = qrcode(0, "M");
    code.addData(url);
    code.make();
    qrImage.src = code.createDataURL(6, 4);
    qrRenderedFor = url;
    if (qrUrl) qrUrl.textContent = url.replace(/^https?:\/\//, "");
    if (qrNote) {
      const local = ["localhost", "127.0.0.1", "::1"].includes(
        window.location.hostname
      );
      qrNote.textContent = local
        ? "This QR points to a local address. Publish the game (or use your computer's LAN address) so a phone can reach it."
        : "Scan the code with your phone camera to open the game, then install it from the browser menu.";
    }
  } catch (e) {
    if (qrNote) {
      qrNote.textContent =
        "Could not generate the QR code. Open this page on your phone instead.";
    }
  }
}

function openInstall() {
  if (!installModal) return;
  track("install_guide_opened");
  renderQr();
  if (installNow) installNow.hidden = !installPrompt;
  installModal.hidden = false;
  document.body.classList.add("modal-open");
  if (installClose) installClose.focus();
}

function closeInstall() {
  if (!installModal) return;
  installModal.hidden = true;
  document.body.classList.remove("modal-open");
  if (installBtn) installBtn.focus();
}

if (installBtn) installBtn.addEventListener("click", openInstall);
if (installClose) installClose.addEventListener("click", closeInstall);
if (installModal) {
  installModal.addEventListener("click", (event) => {
    if (event.target === installModal) closeInstall();
  });
}

// Hide the install button when the game is already installed as an app.
try {
  if (
    installBtn &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone)
  ) {
    installBtn.hidden = true;
  }
} catch (e) {
  /* ignore */
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  track("install_prompt_available");
  if (installNow) installNow.hidden = false;
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  track("app_installed");
  if (installNow) installNow.hidden = true;
  if (installBtn) installBtn.hidden = true;
});

if (installNow) {
  installNow.addEventListener("click", async () => {
    if (!installPrompt) {
      closeInstall();
      return;
    }
    track("install_now_clicked");
    installPrompt.prompt();
    try {
      await installPrompt.userChoice;
    } catch (e) {
      /* ignore */
    }
    installPrompt = null;
    installNow.hidden = true;
  });
}

function toggleSound() {
  soundMuted = !soundMuted;
  try {
    localStorage.setItem("poker24.muted", soundMuted ? "1" : "0");
  } catch (e) {
    /* ignore */
  }
  updateSoundButton();
  track("sound_toggled", { muted: soundMuted ? 1 : 0 });
  if (!soundMuted) playSound("audio/click.wav");
}

if (soundBtn) soundBtn.addEventListener("click", toggleSound);

// The expression box doubles as a start button while it shows the prompt.
if (resultInput) {
  resultInput.addEventListener("click", () => {
    if (attracting) stopAttract();
    if (!attracting && resultInput.value === START_PROMPT) start();
  });
}

// Link-outs to the iCoolPON platform (guide CTAs).
document.querySelectorAll("a[data-outbound]").forEach((link) => {
  link.addEventListener("click", () => {
    track("outbound_icoolpon", {
      placement: link.getAttribute("data-outbound")
    });
  });
});

// Mouse/touch users should not keep a game button focused after clicking it,
// otherwise Enter would re-activate that button instead of checking the answer.
// Keyboard-generated clicks (detail === 0) keep focus for accessibility.
document.addEventListener("click", (event) => {
  if (event.detail === 0) return;
  const button =
    event.target && event.target.closest ? event.target.closest("button") : null;
  if (button && !button.closest(".modal") && !button.closest(".topbar")) {
    button.blur();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (guideModal && !guideModal.hidden) {
      closeGuide();
      return;
    }
    if (installModal && !installModal.hidden) {
      closeInstall();
      return;
    }
  }
  if (
    (guideModal && !guideModal.hidden) ||
    (installModal && !installModal.hidden)
  ) {
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // Let a focused button handle Enter/Space itself (avoids double activation).
  const tag = event.target && event.target.tagName;
  if ((event.key === "Enter" || event.key === " ") && tag === "BUTTON") return;

  const key = event.key;
  if (key >= "1" && key <= "4") {
    nmbrSelect(Number(key) - 1);
  } else if (key === "+" || key === "-" || key === "/") {
    inputColect(key);
  } else if (key === "*" || key.toLowerCase() === "x") {
    inputColect("*");
  } else if (key === "(") {
    priorUsed();
  } else if (key === "=" || key === "Enter") {
    if (!attracting && resultInput && resultInput.value === START_PROMPT) {
      start();
    } else {
      inputColect("=");
    }
  } else if (key === "Backspace" || key === "Delete") {
    inputRemove();
  } else if (key.toLowerCase() === "n") {
    start();
  } else if (key.toLowerCase() === "m") {
    toggleSound();
  } else if (key === "?") {
    openGuide();
  } else {
    return;
  }
  event.preventDefault();
});

document.addEventListener("pointerdown", noteActivity, true);
document.addEventListener("keydown", noteActivity, true);

updateSoundButton();
renderStats();
initAnalytics();
if (analyticsEnabled()) {
  const privacyNote = document.getElementById("privacyNote");
  if (privacyNote) privacyNote.hidden = false;
}
scheduleIdleAttract(ATTRACT_FIRST_DELAY);

// Offline support / installability: production builds only, so the dev server
// never serves a stale service worker.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
