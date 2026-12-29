// ==========================================
// PART 1: AUDIO, RANK & TRIAL I (CIPHER)
// ==========================================
const ctx = new (window.AudioContext || window.webkitAudioContext)();

function tone(freq, dur = 0.12, type = 'sine') {
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.1, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
}

const solved = { c1: false, c2: false, c3: false };
const ranks = ['PAWN [0/3]', 'KNIGHT [1/3]', 'STRATEGIST [2/3]', '♛ SOVEREIGN [3/3]'];

function markSolved(trialKey, chamberId) {
    if (solved[trialKey]) return;
    solved[trialKey] = true;
    document.getElementById(chamberId).classList.add('solved');
    const count = Object.values(solved).filter(Boolean).length;
    document.getElementById('rankBadge').textContent = ranks[count];
    tone(523.25, 0.25, 'triangle');
    if (count === 3) {
        setTimeout(() => tone(783.99, 0.4, 'triangle'), 200);
    }
}

// ========== TRIAL I: ROYAL CIPHER ==========
const runes = ['⚔️', '🛡️', '👑', '🔥', '💀', '⚡'];
let secretCode = [];
let currentGuess = [];
let attemptsLeft = 6;
let cipherOver = false;

const runePad = document.getElementById('runePad');
const slots = document.querySelectorAll('#cipherInput .slot');
const historyBox = document.getElementById('cipherHistory');
const cipherStatus = document.getElementById('cipherStatus');

function initCipher() {
    secretCode = Array.from({ length: 4 }, () => runes[Math.floor(Math.random() * runes.length)]);
    currentGuess = [];
    attemptsLeft = 6;
    cipherOver = false;
    historyBox.innerHTML = '';
    cipherStatus.textContent = '6 TRIES';
    renderSlots();
}

function renderSlots() {
    slots.forEach((slot, i) => slot.textContent = currentGuess[i] || '');
}

runes.forEach(r => {
    const btn = document.createElement('button');
    btn.textContent = r;
    btn.style.fontSize = '18px';
    btn.style.padding = '6px';
    btn.addEventListener('click', () => {
        if (cipherOver || currentGuess.length >= 4) return;
        currentGuess.push(r);
        tone(380, 0.08);
        renderSlots();
    });
    runePad.appendChild(btn);
});

document.getElementById('cipherClear').addEventListener('click', () => {
    if (cipherOver) return;
    currentGuess = [];
    renderSlots();
});

document.getElementById('cipherSubmit').addEventListener('click', () => {
    if (cipherOver) {
        initCipher();
        return;
    }
    if (currentGuess.length < 4) return;

    let exact = 0;
    let partial = 0;
    const secretCopy = [...secretCode];
    const guessCopy = [...currentGuess];

    // Check exact position matches
    for (let i = 0; i < 4; i++) {
        if (guessCopy[i] === secretCopy[i]) {
            exact++;
            secretCopy[i] = null;
            guessCopy[i] = null;
        }
    }

    // Check color/symbol matches in wrong position
    for (let i = 0; i < 4; i++) {
        if (guessCopy[i]) {
            const idx = secretCopy.indexOf(guessCopy[i]);
            if (idx !== -1) {
                partial++;
                secretCopy[idx] = null;
            }
        }
    }

    const row = document.createElement('div');
    row.className = 'cipher-row';
    const clues = '🟢'.repeat(exact) + '🟡'.repeat(partial) + '⚫'.repeat(4 - exact - partial);
    row.innerHTML = `<span>${currentGuess.join('')}</span><span class="cipher-clues">${clues}</span>`;
    historyBox.appendChild(row);

    attemptsLeft--;
    currentGuess = [];
    renderSlots();

    if (exact === 4) {
        cipherStatus.textContent = 'CRACKED';
        cipherOver = true;
        markSolved('c1', 'chamber1');
    } else if (attemptsLeft === 0) {
        cipherStatus.textContent = `FAILED: ${secretCode.join('')}`;
        cipherOver = true;
        tone(140, 0.3, 'sawtooth');
    } else {
        cipherStatus.textContent = `${attemptsLeft} TRIES`;
        tone(300, 0.1);
    }
});

initCipher();
// ==========================================
// PART 2: TRIAL II (ECHO) & TRIAL III (GAMBIT)
// ==========================================

// ========== TRIAL II: RUNIC ECHO ==========
const cells = document.querySelectorAll('.cell');
const echoStart = document.getElementById('echoStart');
const echoStatus = document.getElementById('echoStatus');
const cellFreqs =;

let sequence = [];
let playerStep = 0;
let canClickMatrix = false;

function flashCell(id) {
    const cell = cells[id];
    cell.classList.add('lit');
    tone(cellFreqs[id], 0.18, 'triangle');
    setTimeout(() => cell.classList.remove('lit'), 320);
}

echoStart.addEventListener('click', () => {
    if (canClickMatrix) return;
    sequence = Array.from({ length: 6 }, () => Math.floor(Math.random() * 9));
    playerStep = 0;
    canClickMatrix = false;
    echoStart.disabled = true;
    echoStatus.textContent = 'WATCH';

    sequence.forEach((cellId, idx) => {
        setTimeout(() => {
            flashCell(cellId);
            if (idx === sequence.length - 1) {
                setTimeout(() => {
                    canClickMatrix = true;
                    echoStatus.textContent = 'STEP 0/6';
                }, 450);
            }
        }, (idx + 1) * 580);
    });
});

cells.forEach(cell => {
    cell.addEventListener('click', () => {
        if (!canClickMatrix) return;
        const id = Number(cell.dataset.id);
        flashCell(id);

        if (id === sequence[playerStep]) {
            playerStep++;
            echoStatus.textContent = `STEP ${playerStep}/6`;
            if (playerStep === 6) {
                canClickMatrix = false;
                echoStatus.textContent = 'MASTERED';
                echoStart.disabled = false;
                echoStart.textContent = 'REPLAY';
                markSolved('c2', 'chamber2');
            }
        } else {
            canClickMatrix = false;
            cell.classList.add('wrong');
            tone(130, 0.35, 'sawtooth');
            echoStatus.textContent = 'BROKEN';
            setTimeout(() => cell.classList.remove('wrong'), 400);
            echoStart.disabled = false;
            echoStart.textContent = 'RETRY';
        }
    });
});

// ========== TRIAL III: CROWN GAMBIT (NIM AI) ==========
const stonesBox = document.getElementById('stonesBox');
const gambitStatus = document.getElementById('gambitStatus');
const takeBtns = document.querySelectorAll('.take-btn');
let stones = 15;
let playerTurn = true;

function renderStones() {
    stonesBox.innerHTML = '';
    for (let i = 0; i < stones; i++) {
        const s = document.createElement('div');
        s.className = 'stone';
        stonesBox.appendChild(s);
    }
    takeBtns.forEach(b => {
        b.disabled = !playerTurn || Number(b.dataset.take) > stones;
    });
}

function resetGambit() {
    stones = 15;
    playerTurn = true;
    gambitStatus.textContent = 'YOUR TURN (15)';
    renderStones();
}

takeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (!playerTurn) return;
        const take = Number(btn.dataset.take);
        if (take > stones) return;

        stones -= take;
        tone(340, 0.1);
        playerTurn = false;
        renderStones();

        if (stones === 0) {
            gambitStatus.textContent = 'DEFEATED';
            tone(140, 0.35, 'sawtooth');
            return;
        }

        gambitStatus.textContent = `AI THINKING (${stones})...`;

        setTimeout(() => {
            // Optimal Misère Nim AI: leaves (4k + 1) stones when possible
            let aiTake = (stones - 1) % 4;
            if (aiTake === 0) aiTake = Math.min(stones, Math.floor(Math.random() * 3) + 1);

            stones -= aiTake;
            tone(240, 0.12);

            if (stones === 0) {
                gambitStatus.textContent = `AI TOOK ${aiTake} — YOU WIN`;
                renderStones();
                markSolved('c3', 'chamber3');
            } else {
                playerTurn = true;
                gambitStatus.textContent = `AI TOOK ${aiTake} — YOUR TURN (${stones})`;
                renderStones();
            }
        }, 650);
    });
});

document.getElementById('gambitReset').addEventListener('click', resetGambit);
resetGambit();
