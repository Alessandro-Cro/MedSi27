import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getDatabase, ref, set, get, query, orderByChild, limitToLast } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

(() => {
    // Configurazione Firebase
    const firebaseConfig = {
        apiKey: "AIzaSyB4hmY1DIjID2DuYyiXTFZDUP3dNIU8V1s",
        authDomain: "dino-8148f.firebaseapp.com",
        databaseURL: "https://dino-8148f-default-rtdb.europe-west1.firebasedatabase.app",
        projectId: "dino-8148f",
        storageBucket: "dino-8148f.appspot.com",
        messagingSenderId: "250616453153",
        appId: "1:250616453153:web:bbf29808a8b869a0a9eb60",
        measurementId: "G-PW9C89WJ74"
    };

    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);

    // Elementi DOM
    const startScreen = document.getElementById('startScreen');
    const startButton = document.getElementById('startButton');
    const fullscreenButton = document.getElementById('fullscreenButton');
    const playerNameInput = document.getElementById('playerName');
    const leaderboard = document.getElementById('leaderboard');
    const gameArea = document.getElementById('gameArea');
    const dino = document.getElementById('dino');
    const jumpButton = document.getElementById('jumpButton');
    const livesContainer = document.getElementById('livesContainer');
    const scoreDisplay = document.getElementById('score');
    const scenery = document.getElementById('scenery');

    // Stato del gioco (protetto dentro closure IIFE)
    let gameActive = false;
    let playerName = "";
    let lives = 3;
    let score = 0;
    let shadowScore = 13; // Controllo anti-manomissione memoria (score * 7 + 13)
    let gameStartTime = 0;

    // Fisica del salto
    const GROUND_Y = 20;
    let dinoBottom = GROUND_Y;
    let velocityY = 0;
    const GRAVITY = -0.68;
    const JUMP_FORCE = 13.5;
    let isJumping = false;

    // Ostacoli e timing
    let obstacles = [];
    let cactusCount = 0;
    let consecutiveJumps = 0;
    let nextSpawnTimer = 0;
    let lastFrameTime = 0;
    let animationFrameId = null;
    let bgEventTimeoutId = null;

    // Animazione sprite medico (griglia 3 colonne x 6 righe, frame 60x75px)
    const FRAME_W = 60;
    const FRAME_H = 75;
    const runFrames = [
        { col: 0, row: 2 }, // Riga 3, Col 1
        { col: 1, row: 2 }, // Riga 3, Col 2
        { col: 2, row: 2 }, // Riga 3, Col 3
        { col: 1, row: 2 }  // Passo intermedio
    ];
    let currentFrameIndex = 0;
    let spriteAnimTimer = 0;

    function setDinoSprite(col, row) {
        dino.style.backgroundPosition = `-${col * FRAME_W}px -${row * FRAME_H}px`;
    }

    function updateScore(newScore) {
        score = newScore;
        shadowScore = score * 7 + 13;
        scoreDisplay.textContent = `Punti: ${score}`;
    }

    function verifyScoreIntegrity() {
        return score * 7 + 13 === shadowScore;
    }

    function updateLivesDisplay() {
        livesContainer.textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
    }

    // Salto
    function jump(e) {
        if (e) e.preventDefault();
        if (!gameActive || isJumping) return;

        isJumping = true;
        velocityY = JUMP_FORCE;
        setDinoSprite(1, 5); // Frame salto (Riga 6, Col 2)
    }

    // Controlli (touch su tutta l'area di gioco, click, barra spaziatrice)
    gameArea.addEventListener('touchstart', (e) => {
        if (e.target.tagName !== 'BUTTON') jump(e);
    }, { passive: false });

    gameArea.addEventListener('mousedown', (e) => {
        if (e.target.tagName !== 'BUTTON') jump(e);
    });

    jumpButton.addEventListener('touchstart', jump, { passive: false });
    jumpButton.addEventListener('click', jump);

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            jump(e);
        }
    });

    // Fullscreen
    function enterFullscreen() {
        const elem = document.documentElement;
        if (elem.requestFullscreen) elem.requestFullscreen().catch(() => {});
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    }
    fullscreenButton.addEventListener('click', enterFullscreen);

    // Eventi di sfondo (Ambulanza GIF ed Elicottero giallo)
    function spawnBackgroundVehicle(className, durationMs) {
        const vehicle = document.createElement('div');
        vehicle.classList.add(className);
        scenery.appendChild(vehicle);

        setTimeout(() => {
            if (vehicle.parentNode) vehicle.remove();
        }, durationMs + 150);
    }

    function scheduleBackgroundEvents() {
        if (!gameActive) return;

        const delay = Math.random() * 8000 + 6000; // Tra 6 e 14 secondi
        bgEventTimeoutId = setTimeout(() => {
            if (!gameActive) return;

            if (Math.random() < 0.55) {
                spawnBackgroundVehicle('ambulance', 4500);
            } else {
                spawnBackgroundVehicle('helicopter', 7000);
            }
            scheduleBackgroundEvents();
        }, delay);
    }

    // Generazione ostacoli
    function spawnObstacle() {
        const el = document.createElement('div');
        el.classList.add('cactus');
        cactusCount++;

        let type = 'small';
        if (cactusCount > 5) {
            const r = Math.random();
            if (consecutiveJumps >= 10 && Math.random() < 0.12) {
                type = 'ultrafast';
            } else if (r < 0.5) {
                type = 'small';
            } else if (r < 0.8) {
                type = 'large';
            } else {
                type = 'wide';
            }
        }

        el.classList.add(type);
        const startX = gameArea.clientWidth + 20;
        el.style.left = `${startX}px`;
        gameArea.appendChild(el);

        // Velocità in pixel al secondo (aumenta leggermente col punteggio)
        const difficultyBonus = Math.min(score * 3.5, 180);
        let speed = 340 + difficultyBonus;
        if (type === 'ultrafast') speed *= 1.45;
        else if (Math.random() < 0.25) speed *= 1.2;

        obstacles.push({ el, x: startX, speed });
    }

    function clearObstacles() {
        obstacles.forEach(obs => obs.el.remove());
        obstacles = [];
    }

    // Collisione precisa con margine di tolleranza (hitbox generosa)
    function checkCollision(obsEl) {
        const dRect = dino.getBoundingClientRect();
        const oRect = obsEl.getBoundingClientRect();
        const padX = 14;
        const padY = 10;

        return !(
            dRect.right - padX < oRect.left + padX ||
            dRect.left + padX > oRect.right - padX ||
            dRect.bottom - padY < oRect.top + padY ||
            dRect.top + padY > oRect.bottom - padY
        );
    }

    // Loop principale a 60fps
    function gameLoop(timestamp) {
        if (!gameActive) return;

        if (!lastFrameTime) lastFrameTime = timestamp;
        const dt = Math.min((timestamp - lastFrameTime) / 1000, 0.05); // Delta time in secondi
        lastFrameTime = timestamp;

        // 1. Fisica salto del medico
        if (isJumping) {
            dinoBottom += velocityY * (dt * 60);
            velocityY += GRAVITY * (dt * 60);

            if (dinoBottom <= GROUND_Y) {
                dinoBottom = GROUND_Y;
                velocityY = 0;
                isJumping = false;
            }
            dino.style.bottom = `${dinoBottom}px`;
        } else {
            // 2. Animazione corsa
            spriteAnimTimer += dt;
            if (spriteAnimTimer >= 0.1) {
                spriteAnimTimer = 0;
                currentFrameIndex = (currentFrameIndex + 1) % runFrames.length;
                const f = runFrames[currentFrameIndex];
                setDinoSprite(f.col, f.row);
            }
        }

        // 3. Spawn ostacoli
        nextSpawnTimer -= dt;
        if (nextSpawnTimer <= 0) {
            spawnObstacle();
            const minGap = Math.max(0.85, 1.3 - score * 0.005);
            nextSpawnTimer = minGap + Math.random() * 0.9;
        }

        // 4. Movimento ostacoli e collisioni
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.x -= obs.speed * dt;
            obs.el.style.left = `${obs.x}px`;

            if (checkCollision(obs.el)) {
                obs.el.remove();
                obstacles.splice(i, 1);
                handleLifeLost();
                return;
            }

            if (obs.x < -100) {
                obs.el.remove();
                obstacles.splice(i, 1);
                updateScore(score + 1);
                consecutiveJumps++;
            }
        }

        animationFrameId = requestAnimationFrame(gameLoop);
    }

    function handleLifeLost() {
        lives--;
        consecutiveJumps = 0;
        updateLivesDisplay();
        gameActive = false;
        cancelAnimationFrame(animationFrameId);
        if (bgEventTimeoutId) clearTimeout(bgEventTimeoutId);

        if (lives > 0) {
            document.getElementById('remainingLives').textContent = lives;
            document.getElementById('lifeLostMessage').style.display = 'block';
        } else {
            setDinoSprite(2, 5); // Medico steso a terra (Riga 6, Col 3)
            const totalDuration = Date.now() - gameStartTime;
            saveScore(score, totalDuration);
            showGameOverScreen();
        }
    }

    document.getElementById("closePopup").addEventListener("click", () => {
        document.getElementById("lifeLostMessage").style.display = "none";
        clearObstacles();
        dinoBottom = GROUND_Y;
        dino.style.bottom = `${GROUND_Y}px`;
        isJumping = false;
        gameActive = true;
        lastFrameTime = 0;
        nextSpawnTimer = 1.0;
        scheduleBackgroundEvents();
        animationFrameId = requestAnimationFrame(gameLoop);
    });

    function showGameOverScreen() {
        const gameOverText = document.getElementById('gameOverText');
        const gameOverImage = document.getElementById('gameOverImage');
        const restartButton = document.getElementById('restartGame');

        document.getElementById('gameOverScreen').style.display = 'block';
        gameOverText.textContent = `Game Over! Punteggio: ${score}`;
        gameOverImage.style.display = 'none';
        restartButton.style.display = 'block';
    }

    function startGame() {
        if (gameActive) return;

        lives = 3;
        cactusCount = 0;
        consecutiveJumps = 0;
        dinoBottom = GROUND_Y;
        velocityY = 0;
        isJumping = false;
        lastFrameTime = 0;
        nextSpawnTimer = 1.2;

        updateLivesDisplay();
        updateScore(0);
        clearObstacles();

        dino.style.bottom = `${GROUND_Y}px`;
        setDinoSprite(0, 2);

        startScreen.style.display = 'none';
        leaderboard.style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        gameArea.style.display = 'block';
        jumpButton.style.display = 'block';

        gameActive = true;
        gameStartTime = Date.now();

        if (bgEventTimeoutId) clearTimeout(bgEventTimeoutId);
        scheduleBackgroundEvents();
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    function resetGame() {
        gameActive = false;
        cancelAnimationFrame(animationFrameId);
        if (bgEventTimeoutId) clearTimeout(bgEventTimeoutId);
        clearObstacles();

        document.getElementById('gameOverScreen').style.display = 'none';
        gameArea.style.display = 'none';
        jumpButton.style.display = 'none';
        startScreen.style.display = 'flex';
        leaderboard.style.display = 'block';
        updateLeaderboard();
    }

    document.getElementById('restartGame').addEventListener('click', resetGame);

    // --- FIREBASE CLASSIFICA TOP 5 ---
    function sanitizeName(name) {
        return name.replace(/[.#$\[\]\/]/g, "").trim().slice(0, 15);
    }

    function updateLeaderboard() {
        const top5Query = query(ref(db, "leaderboard_medicina"), orderByChild("score"), limitToLast(5));

        get(top5Query).then((snapshot) => {
            if (snapshot.exists()) {
                const entries = [];
                snapshot.forEach((child) => {
                    const val = child.val();
                    const sc = typeof val === "object" ? val.score : val;
                    entries.push({ name: child.key, score: sc });
                });
                entries.sort((a, b) => b.score - a.score);

                const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
                leaderboard.innerHTML = "<h2>🏆 Top 5 Medicina 🏆</h2>";
                entries.forEach((entry, i) => {
                    leaderboard.innerHTML += `<p>${medals[i]} ${entry.name} - <strong>${entry.score}</strong> pt</p>`;
                });
            } else {
                leaderboard.innerHTML = "<h2>🏆 Top 5 Medicina 🏆</h2><p>Nessun punteggio</p>";
            }
        }).catch(() => {
            leaderboard.innerHTML = "<p>Classifica non disponibile</p>";
        });
    }

    function saveScore(finalScore, durationMs) {
        if (!playerName || finalScore <= 0) return;
        if (!verifyScoreIntegrity()) return; // Blocca alterazioni in memoria

        const playerRef = ref(db, "leaderboard_medicina/" + playerName);
        get(playerRef).then((snapshot) => {
            const oldBest = snapshot.exists()
                ? (typeof snapshot.val() === "object" ? snapshot.val().score : snapshot.val())
                : 0;

            if (finalScore > oldBest) {
                set(playerRef, {
                    score: finalScore,
                    duration: Math.round(durationMs)
                }).then(() => updateLeaderboard());
            }
        });
    }

    startButton.addEventListener("click", () => {
        const cleaned = sanitizeName(playerNameInput.value);
        if (cleaned.length < 2) {
            alert("Inserisci un nome valido (almeno 2 caratteri)!");
            return;
        }
        playerName = cleaned;
        startGame();
    });

    // Caricamento iniziale classifica
    updateLeaderboard();
})();
