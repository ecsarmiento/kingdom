// ==========================================
// 🐉 KINGDOM DRAGON JUMP — MAIN SCRIPT
// ==========================================

// ========== GAME SETTINGS ==========
const GRAVITY = 0.6;
const JUMP_FORCE = -14;
const GROUND_Y = 80;
const GAME_SPEED = 3;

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
let dragonY = GROUND_Y;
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

// ========== 🐉 JUMP MECHANICS ==========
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

// ========== 🪙 SPAWN COLLECTIBLES ==========
function spawnCollectible() {
    if (!gameActive) return;
    
    const types = ['🪙', '🪙', '🪙', '💎'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const item = document.createElement('div');
    item.className = 'collectible';
    item.textContent = type;
    item.style.right = '-40px';
    item.style.bottom = (100 + Math.random() * 180) + 'px';
    item.dataset.type = type;
    game.appendChild(item);
    collectibles.push(item);
}

// ========== 📐 COLLISION DETECTION ==========
function checkCollision(item) {
    const dragonRect = dragon.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    
    // Simple collision box
    return !(dragonRect.right < itemRect.left || 
             dragonRect.left > itemRect.right || 
             dragonRect.bottom < itemRect.top || 
             dragonRect.top > itemRect.bottom);
}

// ========== 🔄 MAIN GAME LOOP ==========
function update() {
    if (!gameActive) return;
    
    // Apply gravity
    dragonVelocity += GRAVITY;
    dragonY += dragonVelocity;
    
    // Ground collision
    if (dragonY <= GROUND_Y) {
        dragonY = GROUND_Y;
        dragonVelocity = 0;
        isJumping = false;
        dragon.classList.remove('jumping');
    }
    
    // Update dragon position
    dragon.style.bottom = dragonY + 'px';
    
    // Update shadow
    const shadowScale = isJumping ? Math.max(0.3, 1 - (dragonY - GROUND_Y) / 250) : 1;
    const shadowOpacity = isJumping ? Math.max(0.2, 0.6 - (dragonY - GROUND_Y) / 400) : 0.6;
    dragonShadow.style.transform = `scaleX(${shadowScale})`;
    dragonShadow.style.opacity = shadowOpacity;
    
    // Move collectibles & check collisions
    collectibles.forEach((item, index) => {
        const currentRight = parseFloat(item.style.right) || 0;
        item.style.right = (currentRight + GAME_SPEED) + 'px';
        
        // Collision with dragon
        if (checkCollision(item) && !item.classList.contains('collected')) {
            item.classList.add('collected');
            
            if (item.dataset.type === '🪙') {
                coinsCollected++;
                score += 10;
            } else if (item.dataset.type === '💎') {
                gemsCollected++;
                score += 50;
            }
            
            // Update display
            document.getElementById('coinCount').textContent = coinsCollected;
            document.getElementById('gemCount').textContent = `${gemsCollected}/${totalGems}`;
            document.getElementById('score').textContent = score;
            
            // Remove item after animation
            setTimeout(() => {
                item.remove();
                collectibles.splice(index, 1);
            }, 400);
        }
        
        // Remove items that went off-screen
        if (parseFloat(item.style.right) > window.innerWidth + 100) {
            item.remove();
            collectibles.splice(index, 1);
        }
    });
}

// ========== 🏆 LEADERBOARD ==========
function getLeaderboard() {
    const data = localStorage.getItem('kingdomLeaderboard');
    return data ? JSON.parse(data) : [];
}

function saveToLeaderboard(name, finalScore) {
    let leaderboard = getLeaderboard();
    leaderboard.push({ name: name.trim(), score: finalScore });
    // Sort by score (highest first)
    leaderboard.sort((a, b) => b.score - a.score);
    // Keep only top 10
    leaderboard = leaderboard.slice(0, 10);
    localStorage.setItem('kingdomLeaderboard', JSON.stringify(leaderboard));
    renderLeaderboard();
}

function renderLeaderboard() {
    const leaderboard = getLeaderboard();
    if (leaderboard.length === 0) {
        leaderboardEl.innerHTML = '<div style="text-align:center; opacity:0.7; padding:10px;">Play to see scores!</div>';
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
            <strong>${entry.name}</strong> — ${entry.score} pts
        </div>`;
    }).join('');
}

// Show save score popup
function showSaveScorePopup() {
    gameActive = false;
    clearInterval(gameLoop);
    clearInterval(spawnTimer);
    document.getElementById('finalScore').textContent = score;
    document.getElementById('playerNameInput').value = playerName;
    saveScorePopup.style.display = 'block';
}

// Save score to leaderboard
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
    gameActive = true;
    collectibles.forEach(item => item.remove());
    collectibles = [];
    document.getElementById('coinCount').textContent = '0';
    document.getElementById('gemCount').textContent = `0/${totalGems}`;
    document.getElementById('score').textContent = '0';
    startGame();
}

// End game manually (optional — press E key)
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'e' && gameActive) {
        showSaveScorePopup();
    }
});

// ========== 🚀 START THE GAME ==========
function startGame() {
    renderLeaderboard();
    // Spawn collectibles every 1.2–2.5 seconds
    spawnTimer = setInterval(spawnCollectible, 1200 + Math.random() * 1300);
    // Game loop runs ~60fps
    gameLoop = setInterval(update, 1000 / 60);
}

// Start everything when page loads
window.addEventListener('load', () => {
    startGame();
    console.log('🐉 KINGDOM DRAGON JUMP Loaded! Jump with Click or Spacebar! 🎮');
});
