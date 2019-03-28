import localSolutions from "./solutions.json";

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
  // oringinalNmbArray = [];
  imageArray = [];
  flag = false;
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
console.log(findOut);
// var { Timer } = require('lib/easytimer/dist/easytimer.min.js')

let cResult = "";
let iRecord = [];
let nRecord = [];
let nmbrArray = [];
let oringinalNmbArray = [];
let equitionElement = [];
let equitionArray = [];
let tempStor = [];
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
autoDisplay();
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
      tempArray[m].faceup = true;
    }, 80);
  }
}

function autoDisplay() {
  let tempArray;
  var timer = setInterval(function() {
    if (flag1 === START) {
      reset();
      clearInterval(timer);
      return;
    }
    let m = Math.floor(Math.random() * 1466);
    tempArray = findOut.numberArray[m];
    console.log(tempArray);
    preShow(tempArray);
    cResult = robertKnow(tempArray);
    var showUp = document.getElementById("result");
    showUp.value = cResult;
  }, 10000);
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

function start() {
  let image;
  reset();
  clearInterval(interval);

  wait(0);
  flag = false;
  flag1 = START;
  let shulffling = new Audio();
  shulffling.src = "audio/shuffling-cards-1.mp3";
  shulffling.play();

  setTimeout(function() {
    for (let i = 0; i < 4; i++) {
      image = document.getElementById(cardNumber[i]);
      image.className = "";
      document.getElementById("slogan").className = "";
      let click = new Audio();
      click.src = "audio/click.wav";
      click.play();
    }
  }, 900);
  setTimeout(function() {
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
      let click = new Audio();
      click.src = "audio/click.wav";
      click.play();
    }
    oringinalNmbArray = nmbrArray;
    robertKnow(oringinalNmbArray);
    if (cResult) {
      gameYouPlay++;
    }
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
  if (isNum(equitionElement[equitionElement.length - 1])) {
    let click = new Audio();
    click.src = "audio/button-click.mp3";
    click.play();
    return;
  }
  let click = new Audio();
  click.src = "audio/click.wav";
  click.play();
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
// 'parentence' selected
function priorUsed() {
  let click = new Audio();
  click.src = "audio/click.wav";
  click.play();
  var a = document.getElementById("priority1").src;
  if (a.includes("openprior.png")) {
    var image = document.getElementById("priority1");
    image.src = "img/closeprior.png";
    console.log();
    inputColect("(");
  } else {
    document.getElementById("priority1").src = "img/openprior.png";
    inputColect(")");
  }
} // end of priorUsed()

function inputColect(clicked) {
  if (clicked === ")") {
    if (
      equitionElement.length < 3 ||
      isOperator(equitionElement[equitionElement.length - 1])
    ) {
      document.getElementById("priority1").src = "img/closeprior.png";
      let click = new Audio();
      click.src = "audio/button-click.mp3";
      click.play();
      return;
    }
  }
  if (
    isOperator(equitionElement[equitionElement.length - 1]) &&
    clicked !== "(" &&
    clicked !== "=" &&
    isOperator(clicked)
  ) {
    equitionElement.pop();
    nRecord.pop();
  }
  if (clicked !== "(") {
    if (
      isOperator(clicked) &&
      isOperator(equitionElement[equitionElement.length - 1])
    ) {
      let click = new Audio();
      click.src = "audio/button-click.mp3";
      click.play();
      return;
    }
  }
  if (clicked === "(" && isNum(equitionElement[equitionElement.length - 1])) {
    let click = new Audio();
    click.src = "audio/button-click.mp3";
    click.play();
    return;
  }
  flag1 = START;
  let correctAnswer = clicked === 24 && flag2 === 4;
  if (correctAnswer) {
    uGotIt();
    for (let m = 0; m < 4; m++) {
      document.getElementById(cardNumber[m]).src = cardsOnTable[m].image;
      cardsOnTable[m].faceup = true;
      flag2 = 0;
    } // all cards faceup now
    return;
  } else if (isOperator(clicked)) {
    if (
      (!equitionElement.length && clicked !== "(") ||
      (equitionElement.length < 3 && clicked === "=")
    ) {
      let click = new Audio();
      click.src = "audio/button-click.mp3";
      click.play();
      return;
    }
    let click = new Audio();
    click.src = "audio/click.wav";
    click.play();
    nRecord.push(clicked);

    // if (
    //   isOperator(equitionElement[equitionElement.length - 1]) &&
    //   clicked !== "("
    // ) {
    //   equitionElement.pop();
    // }
    if (clicked === "(" && equitionElement) {
      tempStor = equitionElement;
      equitionElement = [];
    }
    // if (tempStor) {
    //   clicked = equitionElement;
  }

  equitionElement[equitionElement.length] = clicked;
  let input = equitionElement;
  if (typeof input !== "string") {
    input = input.join(" ");
  }

  // input = input.replace(/[^0-9%^*\/()\-+.=]/g, '')
  input = input.replace(/[^0-9%^*()/\-+.=]/g, "");
  document.getElementById("result").value = input;
  // if (clicked === "=" || clicked === ")") {
  if (clicked === ")") {
    calculate(equitionElement);
    let a = tempStor.concat(equitionElement);
    tempStor = [];
    equitionElement = a;
    calculate(equitionElement);
  }
  if (clicked === "=") {
    // document.getElementById("priority1").src = "img/openprior.png";
    calculate(equitionElement); //what if temp is true?
    if (tempStor) {
      // equitionElement = "(" + equitionElement;
      return;
    } else {
      document.getElementById("priority1").src = "img/openprior.png";
    }
  } // inputColect(equitionElement);
} // function inputColect end here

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
      inputColect(output);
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
  nRecord = [];
  document.getElementById("priority1").src = "img/openprior.png";
  document.getElementById("result").value = equitionElement;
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
  clearInterval(interval);
  let timeOnFinish = timer;
  timesYouGot++;
  timeUsed = timeUsed + timeOnFinish;
  // yourScor = Math.floor((timesYouGot / gameYouPlay) * 100) + "%";
  document.getElementById("rank").innerHTML =
    "Slvd " + "in " + timeOnFinish + "'";
  // console.log(timeOnFinish);
  let click = new Audio();
  click.src = "audio/instrument1.mp3";
  click.play();
  equitionArray = reArray(nRecord);
  nRecord = [];
  document.getElementById("result").value = equitionArray;
  equitionElement = equitionArray;
  let x = document.getElementById("slogan");
  x.style.color = "white";
  x.innerHTML = "Awesome!!";

  // setTimeout(function() {
  //   // x.style.color = "blue";
  //   // x.innerHTML = "Keep going!";
  //   flag1 = 1;
  //   autoDisplay();
  // }, 5000);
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
      console.log(equitionArray);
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
  let second = 0;
  let min = 0;
  let hour = 0;
  interval = setInterval(function() {
    timer++;
    second = timer % 60;
    min = Math.floor(timer / 60) % 60;
    hour = Math.floor(timer / 3600) % 24;
    showTime =
      ("0" + hour).slice(-2) +
      ":" +
      ("0" + min).slice(-2) +
      ":" +
      ("0" + second).slice(-2);
    document.getElementById("value").innerHTML = showTime;
    if (pauseFlag === true) {
      clearInterval(interval);
    }
  }, 1000);
}

function instruction() {
  let click = new Audio();
  click.src = "audio/computerWork.mp3";
  click.play();
  let cResult1;
  // setTimeout(function() {
  if (flag) {
    let i = Math.floor(Math.random() * 52);
    robertKnow(findOut.numberArray[i]);
  } else {
    cResult1 = robertKnow(oringinalNmbArray);
  }
  if (!cResult1) {
    cResult1 = "Sorry, no solution !";
    flag1 = 1;
    autoDisplay();
  }
  setTimeout(function() {
    // }, 1000);
    let showUp = document.getElementById("result");
    showUp.value = cResult1;
  }, 4000);
}
