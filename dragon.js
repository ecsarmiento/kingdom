// ==========================================
// 🐉 KINGDOM DRAGON JUMP — COMPLETE SCRIPT
// ==========================================

// ==========================================
// 🐉 KINGDOM DRAGON JUMP — UPGRADED SCRIPT
// ==========================================

// ========== GAME & DATABASE SETTINGS ==========
const GRAVITY = 0.6;
const JUMP_FORCE = 14;
const GROUND_PERCENT = 12;
const BASE_SPEED = 4;
const MAX_SPEED = 10;

// Change '/kingdom_scores.json' if using a different Firebase project
const FIREBASE_URL = 'https://firebasedatabase.app';

// ========== ELEMENTS ==========
const game = document.getElementById('game');
const dragon = document.getElementById('dragon');
const dragonShadow = document.getElementById('dragonShadow');
const dragonNameEl = document.getElementById('dragonName');
const sun = document.getElementById('sun');
const moon = document.getElementById('moon');
const stars = document.querySelectorAll('.star');
const leaderboardEl = document.getElementById('leaderboard');
const saveScorePopup = document.getElementById('saveScorePopup');

// ========== GAME STATE ==========
let dragonName = localStorage.getItem('dragonName') || 'My Dragon';
let playerName = localStorage.getItem('kingdomPlayerName') || 'Hero';
let score = 0;
let coinsCollected = 0;
let gemsCollected = 0;
const totalGems = 5;
let currentSpeed = BASE_SPEED;
let dragonJumpHeight = 0;
let dragonVelocity = 0;
let isJumping = false;
let gameActive = true;
let collectibles = [];
let gameLoop = null;
let spawnTimer = null;

dragonNameEl.textContent = dragonName;

// ========== 🔊 WEB AUDIO SOUND EFFECTS ==========
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSound(type) {
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'jump') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'coin') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
    } else if (type === 'gem') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.setValueAtTime(784, now + 0.08);
        osc.frequency.setValueAtTime(1046, now + 0.16);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'gameover') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.35);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    }
}

// ========== 🐉 DRAGON CUSTOMIZATION ==========
document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        dragon.textContent = btn.dataset.emoji;
    });
});

function changeDragonName() {
    const newName = prompt("What's your dragon's name?", dragonName);
    if (newName && newName.trim() !== '') {
        dragonName = newName.trim();
        localStorage.setItem('dragonName', dragonName);
        dragonNameEl.textContent = dragonName;
    }
}

// ========== 🌙 DAY & NIGHT CYCLE ==========
sun.addEventListener('click', () => {
    game.style.background = 'linear-gradient(180deg, #191970 0%, #2F2F4F 60%, #1a472a 100%)';
    sun.style.display = 'none';
    moon.style.display = 'block';
    stars.forEach(s => s.style.display = 'block');
});

moon.addEventListener('click', () => {
    game.style.background = 'linear-gradient(180deg, #87CEEB 0%, #B0E0E6 60%, #90EE90 100%)';
    sun.style.display = 'block';
    moon.style.display = 'none';
    stars.forEach(s => s.style.display = 'none');
});

// ========== 🐉 JUMP MECHANICS ==========
function jump() {
    if (!gameActive || isJumping) return;
    dragonVelocity = JUMP_FORCE;
    isJumping = true;
    dragon.classList.add('jumping');
    playSound('jump');
}

game.addEventListener('pointerdown', (e) => {
    if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') {
        jump();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
    }
});

// ========== 🪙 SPAWN ITEMS & HAZARDS ==========
function spawnCollectible() {
    if (!gameActive) return;

    const types = ['🪙', '🪙', '💎', '🔥'];
    const type = types[Math.floor(Math.random() * types.length)];

    const item = document.createElement('div');
    item.className = 'collectible';
    item.textContent = type;
    item.style.right = '-50px';
    item.dataset.type = type;

    if (type === '🔥') {
        item.style.bottom = `${GROUND_PERCENT}vh`;
    } else {
        item.style.bottom = `${20 + Math.random() * 30}%`;
    }

    game.appendChild(item);
    collectibles.push(item);
}

// ========== 📐 COLLISION DETECTION ==========
function checkCollision(item) {
    const dragonRect = dragon.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const buffer = 15;

    return !(dragonRect.right - buffer < itemRect.left ||
             dragonRect.left + buffer > itemRect.right ||
             dragonRect.bottom - buffer < itemRect.top ||
             dragonRect.top + buffer > itemRect.bottom);
}

// ========== 🔄 MAIN GAME LOOP ==========
function update() {
    if (!gameActive) return;

    // Progressive speed increases with score up to MAX_SPEED
    currentSpeed = Math.min(MAX_SPEED, BASE_SPEED + (score * 0.008));

    // Dragon Physics
    dragonJumpHeight += dragonVelocity;
    dragonVelocity -= GRAVITY;

    if (dragonJumpHeight <= 0) {
        dragonJumpHeight = 0;
        dragonVelocity = 0;
        isJumping = false;
        dragon.classList.remove('jumping');
    }

    dragon.style.bottom = `calc(${GROUND_PERCENT}vh + ${dragonJumpHeight}px)`;

    // Update Shadow
    const maxJumpHeight = 160;
    const shadowScale = isJumping ? Math.max(0.3, 1 - (dragonJumpHeight / maxJumpHeight) * 0.6) : 1;
    const shadowOpacity = isJumping ? Math.max(0.2, 0.6 - (dragonJumpHeight / maxJumpHeight) * 0.4) : 0.6;
    dragonShadow.style.transform = `scaleX(${shadowScale})`;
    dragonShadow.style.opacity = shadowOpacity;

    // Move & Check Collectibles
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        let rightPos = parseFloat(item.style.right) || -50;
        rightPos += currentSpeed;
        item.style.right = `${rightPos}px`;

        if (checkCollision(item)) {
            const type = item.dataset.type;

            if (type === '🔥') {
                playSound('gameover');
                showSaveScorePopup();
                return;
            }

            if (type === '🪙') {
                coinsCollected++;
                score += 10;
                playSound('coin');
            } else if (type === '💎') {
                gemsCollected++;
                score += 50;
                playSound('gem');
            }

            document.getElementById('coinCount').textContent = coinsCollected;
            document.getElementById('gemCount').textContent = `${gemsCollected}/${totalGems}`;
            document.getElementById('score').textContent = score;

            collectibles.splice(i, 1);
            item.classList.add('collected');
            setTimeout(() => item.remove(), 300);

            if (gemsCollected >= totalGems) {
                showSaveScorePopup();
                return;
            }
            continue;
        }

        if (rightPos > window.innerWidth + 100) {
            item.remove();
            collectibles.splice(i, 1);
        }
    }
}

// ========== 🏆 ONLINE FIREBASE LEADERBOARD ==========
async function fetchLeaderboard() {
    leaderboardEl.innerHTML = '<div style="text-align:center; opacity:0.7; padding:8px;">Loading scores...</div>';
    try {
        const res = await fetch(FIREBASE_URL);
        const data = await res.json();
        if (!data) {
            renderLeaderboard([]);
            return;
        }
        const scoresArray = Object.values(data)
            .filter(entry => entry && typeof entry.score === 'number')
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);

        localStorage.setItem('kingdomLeaderboard', JSON.stringify(scoresArray));
        renderLeaderboard(scoresArray);
    } catch (err) {
        // Fallback to local cache if offline
        const cached = JSON.parse(localStorage.getItem('kingdomLeaderboard') || '[]');
        renderLeaderboard(cached);
    }
}

async function saveToLeaderboard(name, finalScore) {
    const cleanName = name.trim().slice(0, 18) || 'Hero';
    const entry = {
        name: cleanName,
        dragon: dragonName,
        score: finalScore,
        date: Date.now()
    };

    try {
        await fetch(FIREBASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(entry)
        });
    } catch (err) {
        console.warn('Could not reach Firebase, saving locally.');
    }
    await fetchLeaderboard();
}

function renderLeaderboard(leaderboard) {
    if (!leaderboard || leaderboard.length === 0) {
        leaderboardEl.innerHTML = '<div style="text-align:center; opacity:0.7; padding:8px;">Play to set the first score!</div>';
        return;
    }

    leaderboardEl.innerHTML = leaderboard.map((entry, index) => {
        let rankClass = '';
        let medal = `${index + 1}.`;
        if (index === 0) { rankClass = 'rank-gold'; medal = '🥇'; }
        else if (index === 1) { rankClass = 'rank-silver'; medal = '🥈'; }
        else if (index === 2) { rankClass = 'rank-bronze'; medal = '🥉'; }

        return `<div class="leader-entry">
            <span class="${rankClass}">${medal}</span>
            <strong>${escapeHTML(entry.name)}</strong> — ${entry.score}
        </div>`;
    }).join('');
}

// Prevent HTML injection from player names
function escapeHTML(str) {
    return str.replace(/[&<>"']/g, m => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[m]));
}

// ========== 🎉 POPUP & GAME STATE HANDLERS ==========
function showSaveScorePopup() {
    gameActive = false;
    clearInterval(gameLoop);
    clearInterval(spawnTimer);
    document.getElementById('finalScore').textContent = score;
    document.getElementById('playerNameInput').value = playerName;
    saveScorePopup.style.display = 'block';
}

async function saveScore() {
    const nameInput = document.getElementById('playerNameInput');
    const name = nameInput.value.trim() || 'Mystery Dragon';
    playerName = name;
    localStorage.setItem('kingdomPlayerName', playerName);
    await saveToLeaderboard(name, score);
    resetGame();
}

function closePopup() {
    saveScorePopup.style.display = 'none';
    if (!gameActive) {
        gameActive = true;
        startLoops();
    }
}

function resetGame() {
    clearInterval(gameLoop);
    clearInterval(spawnTimer);

    score = 0;
    coinsCollected = 0;
    gemsCollected = 0;
    currentSpeed = BASE_SPEED;
    dragonJumpHeight = 0;
    dragonVelocity = 0;
    isJumping = false;
    gameActive = true;

    collectibles.forEach(item => item.remove());
    collectibles = [];

    document.getElementById('coinCount').textContent = '0';
    document.getElementById('gemCount').textContent = `0/${totalGems}`;
    document.getElementById('score').textContent = '0';

    saveScorePopup.style.display = 'none';
    startLoops();
}

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'e' && gameActive) {
        showSaveScorePopup();
    }
});

// ========== 🚀 START THE GAME ==========
function startLoops() {
    clearInterval(gameLoop);
    clearInterval(spawnTimer);
    spawnTimer = setInterval(spawnCollectible, 1300);
    gameLoop = setInterval(update, 1000 / 60);
}

window.addEventListener('load', () => {
    fetchLeaderboard();
    startLoops();
});

