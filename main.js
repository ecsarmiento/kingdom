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

// ========== GAME STATE ==========
let isDay = true;
let eagleSpeed = 3;
let score = 0;
let flagColorIndex = 0;
const flagColors = ['#FFD700', '#FF6347', '#32CD32', '#9370DB', '#00BFFF']; // Yellow, Red, Green, Purple, Blue

// Track unlocked features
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
    
    if (score <= 2) {
        rankDisplay.innerHTML = '🥉 Bronze Squire — New Explorer';
    } else if (score <= 4) {
        rankDisplay.innerHTML = '🥈 Silver Guard — Royal Helper';
    } else if (score <= 6) {
        rankDisplay.innerHTML = '🥇 Gold Knight — Kingdom Protector';
    } else {
        rankDisplay.innerHTML = '👑 Royal King/Queen — Master Builder!';
    }
}

// ========== FEATURE 1 — Knight Waves ==========
knight.addEventListener('click', () => {
    knight.classList.add('wave');
    setTimeout(() => knight.classList.remove('wave'), 700);
    if (!unlocked.knight) {
        unlocked.knight = true;
        updateScore();
    }
});

// ========== FEATURE 2 — Letter K Sparkles ==========
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'k') {
        giantK.classList.add('sparkle');
        setTimeout(() => giantK.classList.remove('sparkle'), 600);
        if (!unlocked.letterK) {
            unlocked.letterK = true;
            updateScore();
        }
    }
});

// ========== FEATURE 3 — Day & Night ==========
function switchDayNight() {
    isDay = !isDay;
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
    if (!unlocked.flag) {
        unlocked.flag = true;
        updateScore();
    }
});

// ========== FEATURE 5 — Cloud Zoom ==========
clouds.forEach(cloud => {
    cloud.addEventListener('click', () => {
        cloud.classList.add('fast');
        setTimeout(() => cloud.classList.remove('fast'), 3000);
    });
});

// ========== FEATURE 6 — Horse Gallops ==========
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        horse.style.left = '90%';
        setTimeout(() => horse.style.left = '-80px', 2500);
        if (!unlocked.horse) {
            unlocked.horse = true;
            updateScore();
        }
    }
});

// ========== FEATURE 7 — Eagle Flies & Speeds Up ==========
function flyEagle() {
    let pos = parseFloat(eagle.style.left) || -70;
    pos += eagleSpeed;
    if (pos > window.innerWidth) pos = -70;
    eagle.style.left = pos + 'px';
    requestAnimationFrame(flyEagle);
}
flyEagle();

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'e') {
        eagleSpeed = 8;
        eagle.style.top = '60px';
        setTimeout(() => {
            eagleSpeed = 3;
            eagle.style.top = '80px';
        }, 2500);
        if (!unlocked.eagle) {
            unlocked.eagle = true;
            updateScore();
        }
    }
});

// ========== FEATURE 8 — Grow Flowers ==========
grass.addEventListener('click', (e) => {
    const flower = document.createElement('div');
    flower.classList.add('flower');
    const flowerEmojis = ['🌸', '🌻', '🌷', '🌼', '💐'];
    flower.innerText = flowerEmojis[Math.floor(Math.random() * flowerEmojis.length)];
    flower.style.left = (e.clientX - 18) + 'px';
    flower.style.bottom = '100px';
    scene.appendChild(flower);
    if (!unlocked.flowers) {
        unlocked.flowers = true;
        updateScore();
    }
});

// ========== TOOLTIP SYSTEM (Help Hints) ==========
function showTooltip(element, tooltip, offsetX = 0, offsetY = -45) {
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

// Attach tooltips
showTooltip(knight, document.getElementById('ttKnight'), 20);
showTooltip(giantK, document.getElementById('ttK'), 20);
showTooltip(sun, document.getElementById('ttSun'), 20);
showTooltip(grass, document.getElementById('ttGrass'), 20);
showTooltip(flag, document.getElementById('ttFlag'), 20);
clouds.forEach(cloud => showTooltip(cloud, document.getElementById('ttCloud'), 20));

// ========== 📦 TREASURE CHEST GAME ==========
let treasureFound = 0;
const chests = [
    { chest: document.getElementById('chest1'), coins: document.getElementById('coins1') },
    { chest: document.getElementById('chest2'), coins: document.getElementById('coins2') },
    { chest: document.getElementById('chest3'), coins: document.getElementById('coins3') },
    { chest: document.getElementById('chest4'), coins: document.getElementById('coins4') }
];

chests.forEach(item => {
    item.chest.addEventListener('click', () => {
        item.chest.style.display = 'none';
        item.coins.style.display = 'block';
        treasureFound++;
        document.getElementById('treasureCount').textContent = treasureFound;
        
        if (treasureFound === 4) {
            alert('🎉 Congratulations! You found ALL the treasure! You are the Royal Treasure Hunter! 👑');
        }
    });
});
