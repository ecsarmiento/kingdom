// ==========================================
// 🏰 KINGDOM ADVENTURE — MAIN GAME SCRIPT
// ==========================================

// ========== PLAYER NICKNAME ==========
let playerName = localStorage.getItem('kingdomPlayerName') || '';

// Ask for nickname when game loads
if (!playerName) {
    playerName = prompt("👋 Welcome to the Kingdom!\n\nWhat's your name, Hero?") || 'Hero';
    localStorage.setItem('kingdomPlayerName', playerName);
}
document.title = `🏰 ${playerName}'s Kingdom Adventure`;

const game = document.getElementById('game');
const sun = document.getElementById('sun');
const moon = document.getElementById('moon');
const stars = document.querySelectorAll('.star');
const flag = document.getElementById('flag');
const grass = document.getElementById('grass');
const victoryPopup = document.getElementById('victoryPopup');

let isDay = true;
let treasureFound = 0;
let enemiesDefeated = 0;
let lives = 3;
let gameActive = true;
let enemySpawner;

// Badge tracking
const badges = {
    treasure: false,
    dayNight: false,
    defender: false,
    kingQueen: false
};

// Flag colours
const flagColours = ['#FFD700', '#FF6347', '#32CD32', '#9370DB', '#00BFFF'];
let flagColorIndex = 0;


// ========== 🎯 ACHIEVEMENT BADGE SYSTEM ==========
function earnBadge(badgeId) {
    if (badges[badgeId]) return;
    badges[badgeId] = true;
    const badge = document.getElementById(`badge${Object.keys(badges).indexOf(badgeId) + 1}`);
    if (badge) badge.classList.add('earned');
    
    checkAllBadges();
}

function checkAllBadges() {
    if (badges.treasure && badges.dayNight && badges.defender) {
        badges.kingQueen = true;
        setTimeout(() => {
            document.getElementById('badge4').classList.add('earned');
            setTimeout(() => {
                victoryPopup.style.display = 'block';
            }, 800);
        }, 300);
    }
}

// ========== 🌙 DAY & NIGHT CYCLE ==========
sun.addEventListener('click', () => {
    isDay = false;
    game.classList.remove('sky-day');
    game.classList.add('sky-night');
    sun.style.display = 'none';
    moon.style.display = 'block';
    stars.forEach(s => s.style.display = 'block');
    earnBadge('dayNight');
});

moon.addEventListener('click', () => {
    isDay = true;
    game.classList.remove('sky-night');
    game.classList.add('sky-day');
    sun.style.display = 'block';
    moon.style.display = 'none';
    stars.forEach(s => s.style.display = 'none');
});

// ========== 🚩 FLAG COLOUR CHANGE ==========
flag.addEventListener('click', () => {
    flagColorIndex = (flagColorIndex + 1) % flagColours.length;
    flag.style.background = flagColours[flagColorIndex];
});

// ========== 📦 TREASURE HUNT ==========
const chests = document.querySelectorAll('.chest');
chests.forEach(chest => {
    chest.addEventListener('click', () => {
        if (chest.classList.contains('opened')) return;
        chest.classList.add('opened');
        chest.innerHTML = '✨💰✨';
        treasureFound++;
        document.getElementById('treasureCount').textContent = treasureFound;
        
        if (treasureFound === chests.length) {
            earnBadge('treasure');
        }
    });
});

// ========== 🌿 GROW FLOWERS ==========
grass.addEventListener('click', (e) => {
    const flowers = ['🌸', '🌻', '🌷', '🌼', '🌺', '💐'];
    const flower = document.createElement('div');
    flower.className = 'flower';
    flower.textContent = flowers[Math.floor(Math.random() * flowers.length)];
    flower.style.left = (e.clientX - 16) + 'px';
    game.appendChild(flower);
    
    setTimeout(() => {
        flower.style.opacity = '0';
        flower.style.transition = 'opacity 1.5s ease';
        setTimeout(() => flower.remove(), 1500);
    }, 3000);
});

// ========== ⚔️ DEFEND THE KINGDOM — ENEMY WAVES ==========
function spawnEnemy() {
    if (!gameActive) return;
    
    const enemyTypes = ['👹', '👺', '🦇', '🐉'];
    const enemy = document.createElement('div');
    enemy.className = 'enemy';
    enemy.textContent = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    enemy.style.top = (120 + Math.random() * 250) + 'px';
    enemy.style.left = '-50px';
    game.appendChild(enemy);
    
    // Click to defeat
    enemy.addEventListener('click', () => {
        enemy.classList.add('hit');
        enemy.textContent = '💥';
        enemiesDefeated++;
        document.getElementById('enemyCount').textContent = enemiesDefeated;
        
        if (enemiesDefeated >= 10) {
            earnBadge('defender');
        }
        
        setTimeout(() => enemy.remove(), 400);
    });
    
    // Move enemy toward castle
    let pos = -50;
    const moveInterval = setInterval(() => {
        if (!enemy.parentElement || !gameActive) {
            clearInterval(moveInterval);
            return;
        }
        pos += 1.2;
        enemy.style.left = pos + 'px';
        
        // Enemy reached castle
        if (pos > window.innerWidth / 2 - 80) {
            clearInterval(moveInterval);
            enemy.remove();
            lives--;
            updateLivesDisplay();
            
            if (lives <= 0) {
                gameOver();
            }
        }
    }, 50);
}

function updateLivesDisplay() {
    const hearts = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
    document.getElementById('lives').textContent = hearts;
}

function gameOver() {
    gameActive = false;
    clearInterval(enemySpawner);
    alert(`💔 The kingdom was overrun!\n\nEnemies defeated: ${enemiesDefeated}\nTreasure found: ${treasureFound}/${chests.length}\n\nClick OK to try again!`);
    location.reload();
}

// Start spawning enemies every 3 seconds
enemySpawner = setInterval(spawnEnemy, 3000);
// Spawn first enemy after 2 seconds
setTimeout(spawnEnemy, 2000);

// ========== 🏰 CASTLE DOOR INTERACTION ==========
document.getElementById('castleDoor').addEventListener('click', () => {
    alert(`🚪 Welcome to the Castle!\n\n📦 Treasure: ${treasureFound}/${chests.length}\n⚔️ Enemies Defeated: ${enemiesDefeated}\n❤️ Lives Remaining: ${lives}\n\nKeep up the great work, Hero! 💪`);
});

console.log('🏰 KINGDOM ADVENTURE Loaded! Click everything to play! 🎮');
// ========== 📛 PLAYER NICKNAME SYSTEM ==========
let playerName = localStorage.getItem('kingdomPlayerName') || '';

// Ask for nickname when game loads
if (!playerName) {
    playerName = prompt("👋 Welcome to the Kingdom!\n\nWhat's your name, Hero?") || 'Hero';
    localStorage.setItem('kingdomPlayerName', playerName);
}
document.title = `🏰 ${playerName}'s Kingdom Adventure`;

// Update victory message with player name
function updateVictoryMessage() {
    const popup = document.getElementById('victoryPopup');
    if (popup) {
        popup.innerHTML = `
            <h2>🎉 👑 ${playerName.toUpperCase()} — YOU ARE THE KING/QUEEN! 👑 🎉</h2>
            <p>You've earned ALL the badges!<br>The Kingdom is yours, ${playerName}!</p>
            <button onclick="changeName()">Change Name</button>
            <button onclick="location.reload()" style="margin-left:10px;">Play Again!</button>
        `;
    }
}

// Call this when player earns all badges
// find this line in your existing code:
// setTimeout(() => { victoryPopup.style.display = 'block'; }, 800);
// and UPDATE it to:
// setTimeout(() => { updateVictoryMessage(); victoryPopup.style.display = 'block'; }, 800);

// ========== CHANGE NICKNAME ==========
function changeName() {
    const newName = prompt("What should we call you?", playerName);
    if (newName && newName.trim() !== '') {
        playerName = newName.trim();
        localStorage.setItem('kingdomPlayerName', playerName);
        document.title = `🏰 ${playerName}'s Kingdom Adventure`;
        alert(`Welcome back, ${playerName}! 😊`);
    }
}

// Press N key anytime to change nickname
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'n') {
        changeName();
    }
});

