// ==========================================
// 🐉 KINGDOM DRAGON JUMP — COMPLETE SCRIPT
// ==========================================

// ========== GAME SETTINGS ==========
const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const GROUND_PERCENT = 12; // 12vh from bottom
const GAME_SPEED = 3.5;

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
let totalGems = 5;
let isDay = true;
let dragonJumpHeight = 0; // How far ABOVE the ground
let dragonVelocity = 0;
let isJumping = false;
let gameActive = true;
let collectibles = [];
let gameLoop;
let spawnTimer;

// Update display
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
    isDay = false;
    game.style.background = 'linear-gradient(180deg, #191970 0%, #2F2F4F 60%, #1a472a 100%)';
    sun.style.display = 'none';
    moon.style.display = 'block';
    stars.forEach(s => s.style.display = 'block');
});

moon.addEventListener('click', () => {
    isDay = true;
    game.style.background = 'linear-gradient(180deg, #87CEEB 0%, #B0E0E6 60%, #90EE90 100%)';
    sun.style.display = 'block';
    moon.style.display = 'none';
    stars.forEach(s => s.style.display = 'none');
});

// ========== 🐉 JUMP MECHANICS — FIXED ==========
function jump() {
    if (!gameActive) return;
    dragonVelocity = JUMP_FORCE;
    isJumping = true;
    dragon.classList.add('jumping');
}

// Click or Space to jump
dragon.addEventListener('click', jump);
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

// ========== 🪙 SPAWN COLLECTIBLES FROM RIGHT SIDE ==========
function spawnCollectible() {
    if (!gameActive) return;
    
    const types = ['🪙', '🪙', '🪙', '💎'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const item = document.createElement('div');
    item.className = 'collectible';
    item.textContent = type;
    item.style.right = '-50px'; // Start off-screen RIGHT
    // Random height between ~20% and ~55% of screen height
    item.style.bottom = `${20 + Math.random() * 35}%`;
    item.dataset.type = type;
    game.appendChild(item);
    collectibles.push(item);
}

// ========== 📐 COLLISION DETECTION ==========
function checkCollision(item) {
    const dragonRect = dragon.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    
    // Smaller hitbox for better gameplay
    const buffer = 15;
    return !(dragonRect.right - buffer < itemRect.left || 
             dragonRect.left + buffer > itemRect.right || 
             dragonRect.bottom - buffer < itemRect.top || 
             dragonRect.top + buffer > itemRect.bottom);
}

// ========== 🔄 MAIN GAME LOOP — DRAGON STILL STAYS! ==========
function update() {
    if (!gameActive) return;
    
 
    // === DRAGON PHYSICS ===
    dragonVelocity += GRAVITY;
    dragonJumpHeight += dragonVelocity;
    
    // Ground collision
    if (dragonJumpHeight <= 0) {
        dragonJumpHeight = 0;
        dragonVelocity = 0;
        isJumping = false;
        dragon.classList.remove('jumping');
    }
    
    // Update dragon vertical position — stays at fixed left position!
    dragon.style.bottom = `calc(${GROUND_PERCENT}vh + ${dragonJumpHeight}px)`;
    
    // Update shadow
    const maxJumpHeight = 150;
    const shadowScale = isJumping 
        ? Math.max(0.3, 1 - (dragonJumpHeight / maxJumpHeight) * 0.6) 
        : 1;
    const shadowOpacity = isJumping 
        ? Math.max(0.2, 0.6 - (dragonJumpHeight / maxJumpHeight) * 0.4) 
        : 0.6;
    dragonShadow.style.transform = `scaleX(${shadowScale})`;
    dragonShadow.style.opacity = shadowOpacity;
    
    // === MOVE COLLECTIBLES LEFTWARD ===
    collectibles.forEach((item, index) => {
        let rightPos = parseFloat(item.style.right) || -50;
        rightPos += GAME_SPEED;
        item.style.right = `${rightPos}px`;
        
        // Collision check
        if (checkCollision(item) && !item.classList.contains('collected')) {
            item.classList.add('collected');
            
            if (item.dataset.type === '🪙') {
                coinsCollected++;
                score += 10;
            } else if (item.dataset.type === '💎') {
                gemsCollected++;
                score += 50;
            }
            
            // Update UI
            document.getElementById('coinCount').textContent = coinsCollected;
            document.getElementById('gemCount').textContent = `${gemsCollected}/${totalGems}`;
            document.getElementById('score').textContent = score;
            
            // Remove collected item
            setTimeout(() => {
                item.remove();
                collectibles.splice(index, 1);
            }, 400);
        }
        
        // Remove items that pass the dragon & go off-screen left
        if (rightPos > window.innerWidth + 100) {
            item.remove();
            collectibles.splice(index, 1);
        }
    });
}

// ========== 🏆 LEADERBOARD SYSTEM ==========
function getLeaderboard() {
    const data = localStorage.getItem('kingdomLeaderboard');
    return data ? JSON.parse(data) : [];
}

function saveToLeaderboard(name, finalScore) {
    let leaderboard = getLeaderboard();
    leaderboard.push({ name: name.trim(), score: finalScore });
    // Sort by highest score first
    leaderboard.sort((a, b) => b.score - a.score);
    // Keep only top 10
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
        let medal = '';
        if (index === 0) { rankClass = 'rank-gold'; medal = '🥇'; }
        else if (index === 1) { rankClass = 'rank-silver'; medal = '🥈'; }
        else if (index === 2) { rankClass = 'rank-bronze'; medal = '🥉'; }
        else { medal = `${index + 1}.`; }
        
        return `<div class="leader-entry">
            <span class="${rankClass}">${medal}</span>
            <strong>${entry.name}</strong> — ${entry.score}
        </div>`;
    }).join('');
}

// ========== 🎉 SAVE SCORE POPUP HANDLERS ==========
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
}

function resetGame() {
    score = 0;
    coinsCollected = 0;
    gemsCollected = 0;
    dragonJumpHeight = 0;
    dragonVelocity = 0;
    gameActive = true;
    
    // Clear all remaining collectibles
    collectibles.forEach(item => item.remove());
    collectibles = [];
    
    // Reset UI
    document.getElementById('coinCount').textContent = '0';
    document.getElementById('gemCount').textContent = `0/${totalGems}`;
    document.getElementById('score').textContent = '0';
    
    startGame();
}

// End game manually — press E key
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'e' && gameActive) {
        showSaveScorePopup();
    }
});

// ========== 🚀 START THE GAME ==========
function startGame() {
    renderLeaderboard();
    // Spawn coins/gems every 1.2–2.5 seconds
    spawnTimer = setInterval(spawnCollectible, 1200 + Math.random() * 1300);
    // Game loop — ~60fps
    gameLoop = setInterval(update, 1000 / 60);
}

// Initialize everything on page load
window.addEventListener('load', () => {
    startGame();
    console.log('🐉 KINGDOM DRAGON JUMP Loaded! Jump with Click or Spacebar! 🎮');
});
