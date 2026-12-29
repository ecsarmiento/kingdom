const scene = document.getElementById('scene');
const sun = document.getElementById('sun');
const moon = document.getElementById('moon');
const stars = document.querySelectorAll('.star');
const knight = document.getElementById('knight');
const giantK = document.getElementById('giantK');
const horse = document.getElementById('horse');
const eagle = document.getElementById('eagle');
const grass = document.getElementById('grass');

let isDay = true;
let eagleSpeed = 3;

// 🛡️ FEATURE 1 — Knight waves when clicked
knight.addEventListener('click', () => {
    knight.classList.add('wave');
    setTimeout(() => knight.classList.remove('wave'), 700);
});

// 🅺 FEATURE 2 — Press K key → Giant K sparkles
document.addEventListener('keydown', (e) => {
    if(e.key.toLowerCase() === 'k') {
        giantK.classList.add('sparkle');
        setTimeout(() => giantK.classList.remove('sparkle'), 600);
    }
});

// 🌞🌙 FEATURE 3 — Switch Day & Night
function switchDayNight() {
    isDay = !isDay;
    if(isDay) {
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
}
sun.addEventListener('click', switchDayNight);
moon.addEventListener('click', switchDayNight);

// 🐴 FEATURE 4 — Press Spacebar → Horse gallops
document.addEventListener('keydown', (e) => {
    if(e.code === 'Space') {
        horse.style.left = '90%';
        setTimeout(() => horse.style.left = '-80px', 2500);
    }
});

// 🦅 FEATURE 5 — Eagle flies & speeds up when E key is pressed
function flyEagle() {
    let pos = parseFloat(eagle.style.left) || -70;
    pos += eagleSpeed;
    if(pos > window.innerWidth) pos = -70;
    eagle.style.left = pos + 'px';
    requestAnimationFrame(flyEagle);
}
flyEagle();

document.addEventListener('keydown', (e) => {
    if(e.key.toLowerCase() === 'e') {
        eagleSpeed = 8;
        setTimeout(() => eagleSpeed = 3, 2500);
    }
});

// 🌸 FEATURE 6 — Click grass to grow new flowers
grass.addEventListener('click', (e) => {
    const flower = document.createElement('div');
    flower.classList.add('flower');
    flower.innerText = '🌸';
    flower.style.left = e.clientX + 'px';
    flower.style.bottom = '100px';
    scene.appendChild(flower);
});
