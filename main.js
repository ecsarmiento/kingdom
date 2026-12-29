// ==========================================
// 🏰 KINGDOM ADVENTURE — MAIN GAME SCRIPT
// ==========================================

// ========== GAME STATE ==========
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
let flag
