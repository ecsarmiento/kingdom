// ==========================================
// 🐉 KINGDOM DRAGON JUMP — COMPLETE SCRIPT
// ==========================================

// ========== GAME SETTINGS ==========
const GRAVITY = 0.6;
const JUMP_FORCE = 14; // Positive force pushes dragon UP
const GROUND_PERCENT = 12;
const GAME_SPEED = 4;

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
let dragonJumpHeight = 0;
let dragonVelocity = 0;
let isJumping = false;
let gameActive = true;
let collectibles = [];
let gameLoop = null;
let spawnTimer = null;

dragonNameEl.textContent = dragonName;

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
    // Prevent double/infinite jumping while in mid-air
    if (!gameActive || isJumping) return; 
    dragonVelocity = JUMP_FORCE;
    isJumping = true;
    dragon.classList.add('jumping');
}

// Allow clicking anywhere on the game screen or pressing Space/Up Arrow
game.addEventListener('pointerdown', (e) => {
    // Avoid jumping when clicking UI buttons
    if (e.target.tagName !== 'BUTTON') jump();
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
    
    // Added fire hazard (🔥) on the ground so jumping has a challenge
    const types = ['🪙', '🪙', '💎', '🔥'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const item = document.createElement('div');
    item.className = 'collectible';
    item.textContent = type;
    item.style.right = '-50px';
    item.dataset.type = type;

    if (type === '🔥') {
        item.style.bottom = `${GROUND_PERCENT}vh`; // Place hazards on the ground
    } else {
        item.style.bottom = `${20 + Math.random() * 30}%`; // Place rewards in the air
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
    
    // === FIXED DRAGON PHYSICS ===
    dragonJumpHeight += dragonVelocity;
    dragonVelocity -= GRAVITY; // Gravity pulls height down toward 0
    
    if (dragonJumpHeight <= 0) {
        dragonJumpHeight = 0;
        dragonVelocity = 0;
        isJumping = false;
        dragon.classList.remove('jumping');
    }
    
    dragon.style.bottom = `calc(${GROUND_PERCENT}vh + ${dragonJumpHeight}px)`;
    
    // Update shadow
    const maxJumpHeight = 160;
    const shadowScale = isJumping ? Math.max(0.3, 1 - (dragonJumpHeight / maxJumpHeight) * 0.6) : 1;
    const shadowOpacity = isJumping ? Math.max(0.2, 0.6 - (dragonJumpHeight / maxJumpHeight) * 0.4) : 0.6;
    dragonShadow.style.transform = `scaleX(${shadowScale})`;
    dragonShadow.style.opacity = shadowOpacity;
    
    // === LOOP BACKWARD TO SAFELY REMOVE ITEMS ===
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        let rightPos = parseFloat(item.style.right) || -50;
        rightPos += GAME_SPEED;
        item.style.right = `${rightPos}px`;
        
        if (checkCollision(item)) {
            const type = item.dataset.type;

            if (type === '🔥') {
                // Hit a hazard -> Game Over
                showSaveScorePopup();
                return;
            }

            if (type === '🪙') {
                coinsCollected++;
                score += 10;
            } else if (type === '💎') {
                gemsCollected++;
                score += 50;
            }
            
            document.getElementById('coinCount').textContent = coinsCollected;
            document.getElementById('gemCount').textContent = `${gemsCollected}/${totalGems}`;
            document.getElementById('score').textContent = score;
            
            // Remove immediately from active array, animate out visually
            collectibles.splice(i, 1);
            item.classList.add('collected');
            setTimeout(() => item.remove(), 300);

            // End round once all 5 gems are collected
            if (gemsCollected >= totalGems) {
                showSaveScorePopup();
                return;
            }
            continue;
        }
        
        // Remove off-screen items
        if (rightPos > window.innerWidth + 100) {
            item.remove();
            collectibles.splice(i, 1);
        }
    }
}

// ========== 🏆 LEADERBOARD SYSTEM ==========
function getLeaderboard() {
    const data = localStorage.getItem('kingdomLeaderboard');
    return data ? JSON.parse(data) : [];
}

function saveToLeaderboard(name, finalScore) {
    let leaderboard = getLeaderboard();
    leaderboard.push({ name: name.trim(), score: finalScore });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 10);
    localStorage.setItem('kingdomLeaderboard', JSON.stringify(leaderboard));
    renderLeaderboard();
}

function renderLeaderboard() {
    const leaderboard = getLeaderboard();
    if (leaderboard.length === 0) {
        leaderboardEl.innerHTML = '<div style="text-align:center; opacity:0.7; padding:8px;">Play to see scores!</div>';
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
            <strong>${entry.name}</strong> — ${entry.score}
        </div>`;
    }).join('');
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

function saveScore() {
    const nameInput = document.getElementById('playerNameInput');
    const name = nameInput.value.trim() || 'Mystery Dragon';
    playerName = name;
    localStorage.setItem('kingdomPlayerName', playerName);
    saveToLeaderboard(name, score);
    closePopup();
    resetGame();
}

function closePopup() {
    saveScorePopup.style.display = 'none';
    // Resume the game loops if user clicks "Keep Playing"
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
    spawnTimer = setInterval(spawnCollectible, 1400);
    gameLoop = setInterval(update, 1000 / 60);
}

window.addEventListener('load', () => {
    renderLeaderboard();
    startLoops();
});
