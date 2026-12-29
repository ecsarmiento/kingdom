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
                coinsCollected
