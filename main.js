// ==========================================
// PART 1: SOUND, INTERACTIONS & TOOLTIPS
// ==========================================

// ========== SIMPLE WEB AUDIO SOUND EFFECTS ==========
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, duration = 0.15, type = 'sine') {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

// ========== ELEMENT REFERENCES ==========
const scene = document.getElementById('scene');
const sun = document.getElementById('sun');
const moon = document.getElementById('moon');
const stars = document.querySelectorAll('.star');
const knight = document.getElementById('knight');
const giantK = document.getElementById('giantK');
const horse = document.getElementById('horse');
const eagle = document.getElementById('eagle');
const grass = document.getElementById('grass');
const flag = document.getElementById('flag');
const clouds = document.querySelectorAll('.cloud');
const scoreDisplay = document.getElementById('score');
const rankDisplay = document.getElementById('rank');

// Mobile Control Buttons
const btnK = document.getElementById('btnK');
const btnHorse = document.getElementById('btnHorse');
const btnEagle = document.getElementById('btnEagle');

// ========== GAME STATE ==========
let isDay = true;
let eagleSpeed = 3;
let score = 0;
let flagColorIndex = 0;
const flagColors = ['#FFD700', '#FF6347', '#32CD32', '#9370DB', '#00BFFF'];

const unlocked = {
    knight: false,
    letterK: false,
    dayNight: false,
    flag: false,
    horse: false,
    flowers: false,
    eagle: false
};

// ========== SCORE & RANK SYSTEM ==========
function updateScore() {
    score = Object.values(unlocked).filter(v => v).length;
    scoreDisplay.textContent = score;
    playTone(523.25, 0.2, 'triangle');

    if (score <= 2) {
        rankDisplay.innerHTML = '🥉 Bronze Squire — New Explorer';
    } else if (score <= 4) {
        rankDisplay.innerHTML = '🥈 Silver Guard — Royal Helper';
    } else if (score <= 6) {
        rankDisplay.innerHTML = '🥇 Gold Knight — Kingdom Protector';
    } else {
        rankDisplay.innerHTML = '👑 Royal King/Queen — Master Builder!';
        setTimeout(() => playTone(783.99, 0.35, 'triangle'), 180);
    }
}

// ========== FEATURE 1 — Knight Waves ==========
knight.addEventListener('click', () => {
    knight.classList.add('wave');
    playTone(440, 0.15);
    setTimeout(() => knight.classList.remove('wave'), 700);
    if (!unlocked.knight) {
        unlocked.knight = true;
        updateScore();
    }
});

// ========== FEATURE 2 — Letter K Sparkles ==========
function triggerSparkleK() {
    giantK.classList.add('sparkle');
    playTone(659.25, 0.2, 'triangle');
    setTimeout(() => giantK.classList.remove('sparkle'), 600);
    if (!unlocked.letterK) {
        unlocked.letterK = true;
        updateScore();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'k') triggerSparkleK();
});
giantK.addEventListener('click', triggerSparkleK);
btnK.addEventListener('click', triggerSparkleK);

// ========== FEATURE 3 — Day & Night ==========
function switchDayNight() {
    isDay = !isDay;
    playTone(isDay ? 587.33 : 329.63, 0.2);
    if (isDay) {
        scene.style.background = '#87CEEB';
        sun.style.display = 'block';
        moon.style.display = 'none';
        stars.forEach(s => s.style.display = 'none');
    } else {
        scene.style.background = '#191970';
        sun.style.display = 'none';
        moon.style.display = 'block';
        stars.forEach(s => s.style.display = 'block');
    }
    if (!unlocked.dayNight) {
        unlocked.dayNight = true;
        updateScore();
    }
}
sun.addEventListener('click', switchDayNight);
moon.addEventListener('click', switchDayNight);

// ========== FEATURE 4 — Flag Colour Change ==========
flag.addEventListener('click', () => {
    flagColorIndex = (flagColorIndex + 1) % flagColors.length;
    flag.style.background = flagColors[flagColorIndex];
    playTone(493.88, 0.12);
    if (!unlocked.flag) {
        unlocked.flag = true;
        updateScore();
    }
});

// ========== FEATURE 5 — Cloud Zoom ==========
clouds.forEach(cloud => {
    cloud.addEventListener('click', () => {
        cloud.classList.add('fast');
        playTone(392, 0.12);
        setTimeout(() => cloud.classList.remove('fast'), 3000);
    });
});

// ========== FEATURE 6 — Horse Gallops ==========
function triggerHorseGallop() {
    horse.style.left = '90%';
    playTone(293.66, 0.2, 'sawtooth');
    setTimeout(() => horse.style.left = '-80px', 2500);
    if (!unlocked.horse) {
        unlocked.horse = true;
        updateScore();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') triggerHorseGallop();
});
btnHorse.addEventListener('click', triggerHorseGallop);

// ========== FEATURE 7 — Eagle Flies & Speeds Up ==========
function flyEagle() {
    let pos = parseFloat(eagle.style.left) || -70;
    pos += eagleSpeed;
    if (pos > window.innerWidth) pos = -70;
    eagle.style.left = pos + 'px';
    requestAnimationFrame(flyEagle);
}
flyEagle();

function triggerEagleFast() {
    eagleSpeed = 8;
    eagle.style.top = '55px';
    playTone(739.99, 0.18);
    setTimeout(() => {
        eagleSpeed = 3;
        eagle.style.top = '80px';
    }, 2500);
    if (!unlocked.eagle) {
        unlocked.eagle = true;
        updateScore();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'e') triggerEagleFast();
});
btnEagle.addEventListener('click', triggerEagleFast);

// ========== FEATURE 8 — Grow Flowers ==========
grass.addEventListener('click', (e) => {
    const flower = document.createElement('div');
    flower.classList.add('flower');
    const flowerEmojis = ['🌸', '🌻', '🌷', '🌼', '💐'];
    flower.innerText = flowerEmojis[Math.floor(Math.random() * flowerEmojis.length)];
    flower.style.left = (e.clientX - 16) + 'px';
    scene.appendChild(flower);
    playTone(554.37, 0.1);
    if (!unlocked.flowers) {
        unlocked.flowers = true;
        updateScore();
    }
});

// ========== TOOLTIP SYSTEM ==========
function showTooltip(element, tooltip, offsetX = 15, offsetY = -40) {
    element.addEventListener('mouseover', (e) => {
        tooltip.style.display = 'block';
        tooltip.style.left = (e.clientX + offsetX) + 'px';
        tooltip.style.top = (e.clientY + offsetY) + 'px';
    });
    element.addEventListener('mousemove', (e) => {
        tooltip.style.left = (e.clientX + offsetX) + 'px';
        tooltip.style.top = (e.clientY + offsetY) + 'px';
    });
    element.addEventListener('mouseout', () => {
        tooltip.style.display = 'none';
    });
}

showTooltip(knight, document.getElementById('ttKnight'));
showTooltip(giantK, document.getElementById('ttK'));
showTooltip(sun, document.getElementById('ttSun'));
showTooltip(grass, document.getElementById('ttGrass'));
showTooltip(flag, document.getElementById('ttFlag'));
clouds.forEach(cloud => showTooltip(cloud, document.getElementById('ttCloud')));
// ==========================================
// PART 2: THE 3 MINI-GAMES
// ==========================================

// ========== MINI-GAME 1: 📦 TREASURE CHESTS ==========
let treasureFound = 0;
const treasureDisplay = document.getElementById('treasureCount');

for (let i = 1; i <= 4; i++) {
    const chest = document.getElementById('chest' + i);
    const coins = document.getElementById('coins' + i);
    let opened = false;

    chest.addEventListener('click', () => {
        if (opened) return;
        opened = true;
        chest.textContent = '📭';
        coins.style.display = 'block';
        treasureFound++;
        treasureDisplay.textContent = treasureFound;
        playTone(880, 0.25, 'triangle');

        if (treasureFound === 4) {
            setTimeout(() => alert('💰🎉 You found all 4 royal treasures!'), 200);
        }
    });
}

// ========== MINI-GAME 2: 🎯 CATCH THE GOLDEN K ==========
const startCatchBtn = document.getElementById('startCatchGame');
const goldenKTarget = document.getElementById('goldenK');
const catchScoreDisplay = document.getElementById('catchScore');
const catchTimeDisplay = document.getElementById('catchTime');
let catchScore = 0;
let catchTime = 10;
let catchRunning = false;
let catchTimer;
let moveKInterval;

function moveGoldenK() {
    const maxX = window.innerWidth - 90;
    const maxY = window.innerHeight - 190;
    const randX = Math.max(20, Math.floor(Math.random() * maxX));
    const randY = Math.max(80, Math.floor(Math.random() * maxY));
    goldenKTarget.style.left = randX + 'px';
    goldenKTarget.style.top = randY + 'px';
}

goldenKTarget.addEventListener('click', () => {
    if (!catchRunning) return;
    catchScore++;
    catchScoreDisplay.textContent = catchScore;
    playTone(659.25, 0.12, 'triangle');
    moveGoldenK();
});

startCatchBtn.addEventListener('click', () => {
    if (catchRunning) return;
    catchRunning = true;
    catchScore = 0;
    catchTime = 10;
    catchScoreDisplay.textContent = catchScore;
    catchTimeDisplay.textContent = catchTime;
    startCatchBtn.disabled = true;
    startCatchBtn.textContent = 'Playing...';

    goldenKTarget.style.display = 'block';
    moveGoldenK();
    moveKInterval = setInterval(moveGoldenK, 1100);

    catchTimer = setInterval(() => {
        catchTime--;
        catchTimeDisplay.textContent = catchTime;
        if (catchTime <= 0) {
            clearInterval(catchTimer);
            clearInterval(moveKInterval);
            catchRunning = false;
            goldenKTarget.style.display = 'none';
            startCatchBtn.disabled = false;
            startCatchBtn.textContent = 'Play Again';
            alert(`🎯 Time's up! You caught the Golden K ${catchScore} times!`);
        }
    }, 1000);
});

// ========== MINI-GAME 3: ⚔️ PROTECT THE KINGDOM ==========
const startDefendBtn = document.getElementById('startDefendGame');
let lives = 3;
let surviveTime = 30;
let defendRunning = false;
let defendTimer;
let enemySpawner;
let enemies = [];

function createEnemy() {
    if (!defendRunning) return;

    const enemy = document.createElement('div');
    enemy.style.cssText = `font-size: 40px; position: absolute; top: ${140 + Math.random() * 220}px; left: -50px; cursor: pointer; z-index: 40;`;
    enemy.textContent = ['👹', '👺', '🦇'][Math.floor(Math.random() * 3)];
    scene.appendChild(enemy);
    enemies.push(enemy);

    enemy.addEventListener('click', () => {
        enemy.textContent = '💥';
        playTone(220, 0.15, 'square');
        setTimeout(() => {
            enemy.remove();
            enemies = enemies.filter(e => e !== enemy);
        }, 250);
    });

    let pos = -50;
    const moveEnemy = setInterval(() => {
        if (!defendRunning || !enemy.parentElement) {
            clearInterval(moveEnemy);
            return;
        }
        pos += 2;
        enemy.style.left = pos + 'px';

        if (pos > window.innerWidth / 2 - 100) {
            clearInterval(moveEnemy);
            enemy.remove();
            enemies = enemies.filter(e => e !== enemy);
            lives--;
            playTone(150, 0.25, 'sawtooth');
            updateLivesDisplay();
            if (lives <= 0) endDefendGame(false);
        }
    }, 45);
}

function updateLivesDisplay() {
    document.getElementById('lives').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
}

function endDefendGame(won) {
    defendRunning = false;
    clearInterval(defendTimer);
    clearInterval(enemySpawner);
    enemies.forEach(e => e.remove());
    enemies = [];

    if (won) {
        alert('🏰🎉 YOU WON! You protected the kingdom for 30 seconds! You are a true Kingdom Protector! 🎉🏰');
    } else {
        alert('💔 The kingdom was breached...\n\nDon\'t give up! Try again!');
    }

    startDefendBtn.disabled = false;
    startDefendBtn.textContent = 'Try Again';
}

startDefendBtn.addEventListener('click', () => {
    if (defendRunning) return;

    defendRunning = true;
    lives = 3;
    surviveTime = 30;
    updateLivesDisplay();
    document.getElementById('surviveTime').textContent = surviveTime;
    startDefendBtn.disabled = true;
    startDefendBtn.textContent = 'Defending...';

    enemySpawner = setInterval(createEnemy, 2000);
    createEnemy();

    defendTimer = setInterval(() => {
        surviveTime--;
        document.getElementById('surviveTime').textContent = surviveTime;
        if (surviveTime <= 0) endDefendGame(true);
    }, 1000);
});
