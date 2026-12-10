import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { getDatabase, ref, set, get, query, orderByChild, limitToLast } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

(() => {
    // =========================================================================
    // DATA SCADENZA SFIDA (22 Dicembre 2026 alle 24:00)
    // Formato: "AAAA-MM-GGTHH:MM:SS"
    // =========================================================================
    const DEADLINE_DATE = "2026-12-22T23:59:59";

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
    const auth = getAuth(app);
    const db = getDatabase(app);

    let currentUid = null;
    signInAnonymously(auth)
        .then((cred) => {
            currentUid = cred.user.uid;
        })
        .catch((err) => console.error("Errore auth anonima:", err));

    // Elementi DOM
    const arcadeSplash = document.getElementById('arcadeSplash');
    const arcadeLoaderBar = document.getElementById('arcadeLoaderBar');
    const arcadeStatusText = document.getElementById('arcadeStatusText');
    const arcadeEnterBtn = document.getElementById('arcadeEnterBtn');
    const splashHighScoreBtn = document.getElementById('splashHighScoreBtn');
    const splashScoreModal = document.getElementById('splashScoreModal');
    const splashLeaderboardBody = document.getElementById('splashLeaderboardBody');
    const closeSplashScoreBtn = document.getElementById('closeSplashScoreBtn');

    const startScreen = document.getElementById('startScreen');
    const startButton = document.getElementById('startButton');
    const fullscreenButton = document.getElementById('fullscreenButton');
    const firstNameInput = document.getElementById('firstName');
    const lastNameInput = document.getElementById('lastName');
    const leaderboard = document.getElementById('leaderboard');
    const countdownTimerEl = document.getElementById('countdownTimer');

    const gameArea = document.getElementById('gameArea');
    const dino = document.getElementById('dino');
    const jumpButton = document.getElementById('jumpButton');
    const livesContainer = document.getElementById('livesContainer');
    const scoreDisplay = document.getElementById('score');
    const sky = document.getElementById('sky');

    // Elementi Intro Bar con Enzo & Transizione
    const barIntroScene = document.getElementById('barIntroScene');
    const enzoSprite = document.getElementById('enzoSprite');
    const barDialogue = document.getElementById('barDialogue');
    const wallTransition = document.getElementById('wallTransition');

    // Stato del gioco
    let gameActive = false;
    let introActive = false;
    let hasPlayedIntro = false;
    let introTimers = [];
    let introRunFrameId = null;

    let playerName = "";
    let lives = 3;
    let score = 0;
    let shadowScore = 13;
    let jumpCount = 0;
    let gameStartTime = 0;
    let lastObstacleType = "siringa";
    let lastSpawnedType = null;

    // Fisica del salto
    const GROUND_Y = 24;
    let dinoBottom = GROUND_Y;
    let velocityY = 0;
    const GRAVITY = -0.68;
    const JUMP_FORCE = 11.5;
    let isJumping = false;

    // Animazione rimbalzo morte
    let deathAnimFrameId = null;

    // Ostacoli e timing
    let obstacles = [];
    let cactusCount = 0;
    let consecutiveJumps = 0;
    let nextSpawnTimer = 0;
    let lastFrameTime = 0;
    let animationFrameId = null;

    // Gestione elicottero Pegaso 2
    let heliTimeoutId = null;
    let isHeliInSky = false;

    // Dimensioni sprite medico (48x60 fuori, scalato 2.2x nel bar)
    let activeFrameW = 48;
    let activeFrameH = 60;
    const runFrames = [
        { col: 0, row: 2 },
        { col: 1, row: 2 },
        { col: 2, row: 2 },
        { col: 1, row: 2 }
    ];
    let currentFrameIndex = 0;
    let spriteAnimTimer = 0;

    // Cuori pixel-art 8-bit SVG per l'HUD arcade
    const FULL_HEART_SVG = `<svg class="pixel-heart" viewBox="0 0 11 10" xmlns="http://www.w3.org/2000/svg">
        <path fill="#090d16" d="M2 0h3v1h1V0h3v1h1v1h1v3h-1v2H9v1H8v1H6v1H5V9H3V8H2V7H1V5H0V2h1V1h1V0z"/>
        <path fill="#ff1744" d="M2 1h3v1h1V1h3v1h1v3H9v2H8v1H6v1H5V8H3V7H2V5H1V2h1V1z"/>
        <path fill="#ff8a80" d="M2 2h1v1H2V2zm1-1h1v1H3V1z"/>
    </svg>`;

    const EMPTY_HEART_SVG = `<svg class="pixel-heart" viewBox="0 0 11 10" xmlns="http://www.w3.org/2000/svg">
        <path fill="#090d16" d="M2 0h3v1h1V0h3v1h1v1h1v3h-1v2H9v1H8v1H6v1H5V9H3V8H2V7H1V5H0V2h1V1h1V0z"/>
        <path fill="#37474f" d="M2 1h3v1h1V1h3v1h1v3H9v2H8v1H6v1H5V8H3V7H2V5H1V2h1V1z"/>
    </svg>`;

    function getLocalAttempts(name) {
        try {
            const raw = localStorage.getItem(`medsi27_attempts_${name}`);
            return parseInt(raw, 10) || 0;
        } catch {
            return 0;
        }
    }

    function incrementLocalAttempts(name) {
        const next = getLocalAttempts(name) + 1;
        try {
            localStorage.setItem(`medsi27_attempts_${name}`, String(next));
        } catch {}
        return next;
    }

    function setDinoScale(scale) {
        activeFrameW = 48 * scale;
        activeFrameH = 60 * scale;
        dino.style.width = `${activeFrameW}px`;
        dino.style.height = `${activeFrameH}px`;
        dino.style.backgroundSize = `${144 * scale}px ${360 * scale}px`;
    }

    function setDinoSprite(col, row, yTrim = 0, xOffset = 0) {
        dino.style.backgroundPosition = `-${col * activeFrameW + xOffset}px -${row * activeFrameH - yTrim}px`;
    }

    function clearDeathBounce() {
        if (deathAnimFrameId) {
            cancelAnimationFrame(deathAnimFrameId);
            deathAnimFrameId = null;
        }
    }

    function playDeathBounce(onComplete) {
        clearDeathBounce();
        setDinoSprite(2, 5, 2);

        const restingY = GROUND_Y - 4;
        let bounceVel = Math.max(velocityY * 0.45 + 4.8, 6.2);
        let bouncesLeft = 1;
        let prevTime = performance.now();

        function step(now) {
            const dt = Math.min((now - prevTime) / 1000, 0.05);
            prevTime = now;

            dinoBottom += bounceVel * (dt * 60);
            bounceVel += GRAVITY * (dt * 60);

            if (dinoBottom <= restingY) {
                dinoBottom = restingY;
                if (bouncesLeft > 0) {
                    bouncesLeft--;
                    bounceVel = 3.1;
                } else {
                    dino.style.bottom = `${restingY}px`;
                    deathAnimFrameId = null;
                    if (onComplete) onComplete();
                    return;
                }
            }

            dino.style.bottom = `${dinoBottom}px`;
            deathAnimFrameId = requestAnimationFrame(step);
        }

        deathAnimFrameId = requestAnimationFrame(step);
    }

    // --- 1. PRECARICAMENTO REALE ASSET + SPLASH SCREEN ARCADE ---
    function initArcadeSplash() {
        const assetsToPreload = [
            'images/bar.jpeg',
            'images/enzo.png',
            'images/enzo2.png',
            'images/doc1.png',
            'images/lescottine.png',
            'images/pegaso2.png',
            'images/barella.png',
            'images/libri.png',
            'images/siringa.png',
            'images/laurea.png'
        ];

        let loadedCount = 0;
        let assetsReady = false;
        const total = assetsToPreload.length;

        function finishLoading() {
            if (assetsReady) return;
            assetsReady = true;
            arcadeLoaderBar.style.width = "100%";
            arcadeStatusText.textContent = "READY! (CAFFÈ PRONTO)";
            arcadeEnterBtn.style.display = "inline-block";
        }

        assetsToPreload.forEach((src) => {
            const img = new Image();
            img.onload = img.onerror = () => {
                loadedCount++;
                const pct = Math.round((loadedCount / total) * 100);
                arcadeLoaderBar.style.width = `${pct}%`;
                arcadeStatusText.textContent = `LOADING ASSETS... ${pct}%`;
                if (loadedCount >= total) {
                    setTimeout(finishLoading, 250);
                }
            };
            img.src = src;
        });

        setTimeout(finishLoading, 4000);

        function enterMainMenu() {
            if (!assetsReady) return;
            arcadeSplash.style.display = 'none';
            startScreen.style.display = 'flex';
            leaderboard.style.display = 'block';
        }

        arcadeEnterBtn.addEventListener('click', enterMainMenu);

        splashHighScoreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            updateLeaderboard();
            splashScoreModal.style.display = 'flex';
        });

        closeSplashScoreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            splashScoreModal.style.display = 'none';
        });

        document.addEventListener('keydown', (e) => {
            if (arcadeSplash.style.display !== 'none' && splashScoreModal.style.display === 'none' && (e.code === 'Enter' || e.code === 'Space')) {
                e.preventDefault();
                enterMainMenu();
            }
        });
    }

    // --- 2. CONTO ALLA ROVESCIA E BLOCCO CLASSIFICA ---
    function isChallengeExpired() {
        return Date.now() >= new Date(DEADLINE_DATE).getTime();
    }

    function startCountdown() {
        const targetTime = new Date(DEADLINE_DATE).getTime();
        let wasExpired = isChallengeExpired();

        function updateTimer() {
            const now = Date.now();
            const diff = targetTime - now;

            if (diff <= 0) {
                countdownTimerEl.textContent = "SFIDA TERMINATA!";
                countdownTimerEl.style.color = "#ff5252";
                if (!wasExpired) {
                    wasExpired = true;
                    updateLeaderboard();
                }
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const minutes = Math.floor((diff / 1000 / 60) % 60);
            const seconds = Math.floor((diff / 1000) % 60);

            countdownTimerEl.textContent = `${days}g ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
        }

        updateTimer();
        setInterval(updateTimer, 1000);
    }

    // --- 3. SEQUENZA INTRODUTTIVA AL BAR CON ENZO ---
    function setEnzoFrame(col, row, sheet = 'images/enzo.png') {
        const xPct = (col / 3) * 100;
        const yPct = row * 100;
        enzoSprite.style.backgroundImage = `url('${sheet}')`;
        enzoSprite.style.backgroundPosition = `${xPct}% ${yPct}%`;
    }

    function clearIntroSequence() {
        introActive = false;
        introTimers.forEach(id => clearTimeout(id));
        introTimers = [];
        if (introRunFrameId) {
            cancelAnimationFrame(introRunFrameId);
            introRunFrameId = null;
        }
        barIntroScene.style.display = 'none';
        wallTransition.classList.remove('wipe-active');
        wallTransition.style.animationDuration = '';
    }

    function launchExternalRun() {
        clearIntroSequence();

        setDinoScale(1);
        dino.style.left = '10%';
        dinoBottom = GROUND_Y;
        dino.style.bottom = `${GROUND_Y}px`;
        dino.style.transform = 'scaleX(-1)';
        setDinoSprite(0, 2);

        jumpButton.style.display = 'block';
        gameActive = true;
        gameStartTime = Date.now();
        lastFrameTime = 0;
        nextSpawnTimer = 1.4;

        scheduleHelicopter();
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    function playBarIntro() {
        introActive = true;
        gameActive = false;
        hasPlayedIntro = true;
        jumpButton.style.display = 'none';
        barIntroScene.style.display = 'block';
        wallTransition.classList.remove('wipe-active');

        const areaH = gameArea.clientHeight || 320;
        const enzoSize = Math.round(areaH * 0.48);

        enzoSprite.style.bottom = `${Math.round(areaH * 0.25)}px`;
        enzoSprite.style.left = '18%';
        enzoSprite.style.width = `${enzoSize}px`;
        enzoSprite.style.height = `${enzoSize}px`;

        setDinoScale(2.2);
        const baseDoctorY = Math.round(areaH * 0.11);
        dino.style.left = '33%';
        dino.style.bottom = `${baseDoctorY}px`;
        dino.style.transform = 'scaleX(1)';
        setDinoSprite(1, 1);

        setEnzoFrame(0, 0, 'images/enzo.png');
        barDialogue.textContent = '🧑‍⚕️ Dottore: "Ciao Enzo, un caffè grazie."';

        introTimers.push(setTimeout(() => {
            setDinoSprite(1, 0);
            setEnzoFrame(2, 0, 'images/enzo.png');
            barDialogue.textContent = '☕ Enzo: "Ecco il caffè!"';
        }, 2400));

        introTimers.push(setTimeout(() => {
            setEnzoFrame(2, 1, 'images/enzo2.png');
            setDinoSprite(0, 5);
            dino.style.bottom = `${baseDoctorY + 5}px`;
            barDialogue.textContent = '☕ *Slurp!* Dottore: "Ciao Enzo, grazie!"';
        }, 4800));

        introTimers.push(setTimeout(() => {
            dino.style.bottom = `${baseDoctorY}px`;
            setDinoSprite(1, 0);
        }, 6200));

        introTimers.push(setTimeout(() => {
            setDinoSprite(0, 5);
            setEnzoFrame(3, 1, 'images/enzo2.png');
            barDialogue.textContent = '👋 Enzo: "Ciao, buona fuga dalle Scotte!"';
        }, 7200));

        introTimers.push(setTimeout(() => {
            dino.style.transform = 'scaleX(-1)';
            let runX = 33;
            let stepTimer = 0;
            let stepIdx = 0;
            let wallTriggered = false;
            let prevT = performance.now();

            function runOutOfBar(now) {
                if (!introActive) return;
                const dt = Math.min((now - prevT) / 1000, 0.05);
                prevT = now;

                runX += 20 * dt;
                dino.style.left = `${runX}%`;

                stepTimer += dt;
                if (stepTimer >= 0.11) {
                    stepTimer = 0;
                    stepIdx = (stepIdx + 1) % runFrames.length;
                    setDinoSprite(runFrames[stepIdx].col, runFrames[stepIdx].row);
                }

                if (runX >= 64 && !wallTriggered) {
                    wallTriggered = true;
                    wallTransition.style.animationDuration = '1.5s';
                    wallTransition.classList.add('wipe-active');

                    introTimers.push(setTimeout(() => {
                        if (introRunFrameId) {
                            cancelAnimationFrame(introRunFrameId);
                            introRunFrameId = null;
                        }
                        barIntroScene.style.display = 'none';
                        setDinoScale(1);
                        dino.style.left = '10%';
                        dino.style.bottom = `${GROUND_Y}px`;
                        setDinoSprite(0, 2);
                    }, 720));

                    introTimers.push(setTimeout(() => {
                        launchExternalRun();
                    }, 1500));
                }

                if (!wallTriggered && runX < 105) {
                    introRunFrameId = requestAnimationFrame(runOutOfBar);
                } else if (wallTriggered && introRunFrameId) {
                    introRunFrameId = requestAnimationFrame(runOutOfBar);
                }
            }

            introRunFrameId = requestAnimationFrame(runOutOfBar);
        }, 9600));
    }

    // --- FUNZIONI DI GIOCO ---
    function updateScore(newScore) {
        score = newScore;
        shadowScore = score * 7 + 13;
        scoreDisplay.textContent = `PUNTI: ${score}`;
    }

    function verifyScoreIntegrity() {
        return score * 7 + 13 === shadowScore;
    }

    function updateLivesDisplay() {
        const safeLives = Math.max(0, Math.min(3, lives));
        livesContainer.innerHTML =
            FULL_HEART_SVG.repeat(safeLives) +
            EMPTY_HEART_SVG.repeat(3 - safeLives);
    }

    function jump(e) {
        if (e) e.preventDefault();
        if (!gameActive || introActive || isJumping) return;

        isJumping = true;
        jumpCount++;
        velocityY = JUMP_FORCE;
        setDinoSprite(1, 5, 2, -5);
    }

    gameArea.addEventListener('touchstart', (e) => {
        if (e.target.tagName !== 'BUTTON') jump(e);
    }, { passive: false });

    gameArea.addEventListener('mousedown', (e) => {
        if (e.target.tagName !== 'BUTTON') jump(e);
    });

    jumpButton.addEventListener('touchstart', jump, { passive: false });
    jumpButton.addEventListener('click', jump);

    document.addEventListener('keydown', (e) => {
        if (document.activeElement && document.activeElement.tagName === 'INPUT') {
            return;
        }
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            jump(e);
        }
    });

    function enterFullscreen() {
        const elem = document.documentElement;
        if (elem.requestFullscreen) elem.requestFullscreen().catch(() => {});
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    }
    fullscreenButton.addEventListener('click', enterFullscreen);

    // --- ELICOTTERO PEGASO 2 NEL CIELO ---
    function pauseHelicopterTimer() {
        if (heliTimeoutId) {
            clearTimeout(heliTimeoutId);
            heliTimeoutId = null;
        }
    }

    function clearHelicopters() {
        pauseHelicopterTimer();
        document.querySelectorAll('.helicopter').forEach(el => el.remove());
        isHeliInSky = false;
    }

    function spawnHelicopter() {
        if (!gameActive || isHeliInSky || !sky) return;

        isHeliInSky = true;
        const heli = document.createElement('div');
        heli.classList.add('helicopter');

        const goRight = Math.random() < 0.5;
        heli.classList.add(goRight ? 'dir-right' : 'dir-left');

        sky.appendChild(heli);

        heli.addEventListener('animationend', (e) => {
            if (e.animationName === 'flyHeliRight' || e.animationName === 'flyHeliLeft') {
                heli.remove();
                isHeliInSky = false;
                scheduleHelicopter();
            }
        });
    }

    function scheduleHelicopter() {
        if (!gameActive || isHeliInSky) return;
        pauseHelicopterTimer();

        const delay = Math.random() * 7000 + 4000;
        heliTimeoutId = setTimeout(() => {
            spawnHelicopter();
        }, delay);
    }

    // --- OSTACOLI ALTERNATI E DIFFICOLTÀ PROGRESSIVA ---
    function pickNextObstacleType() {
        if (cactusCount === 1) return 'siringa';
        if (cactusCount === 2) return 'libri';

        const allTypes = ['siringa', 'libri', 'barella', 'laurea'];
        const candidates = allTypes.filter(t => t !== lastSpawnedType);
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    function createSingleObstacle(type, startX, speed) {
        const el = document.createElement('div');
        el.classList.add('cactus', type);
        el.style.left = `${startX}px`;
        gameArea.appendChild(el);
        obstacles.push({ el, x: startX, speed, type });
    }

    function spawnObstacle() {
        cactusCount++;

        const type = pickNextObstacleType();
        lastSpawnedType = type;

        const baseStartX = gameArea.clientWidth + 20;

        const speedIncrease = Math.min(score * 7.5, 240);
        let speed = 290 + speedIncrease;

        if (type === 'laurea' && score >= 4 && Math.random() < 0.45) {
            speed *= 1.24;
        } else if (score >= 7 && Math.random() < Math.min(0.15 + score * 0.012, 0.45)) {
            speed *= 1.22;
        }

        createSingleObstacle(type, baseStartX, speed);

        const doubleChance = score < 10 ? 0 : Math.min(0.14 + (score - 10) * 0.015, 0.42);
        if (Math.random() < doubleChance) {
            const smallAndMed = ['siringa', 'laurea', 'libri'];
            const pairOptions = type === 'barella'
                ? ['siringa', 'laurea']
                : smallAndMed.filter(t => t !== type);
            const secondType = pairOptions[Math.floor(Math.random() * pairOptions.length)];

            const isTightCluster = Math.random() < 0.55;
            const gapPx = isTightCluster
                ? Math.round(52 + speed * 0.06)
                : Math.round(165 + speed * 0.22);

            createSingleObstacle(secondType, baseStartX + gapPx, speed);
            lastSpawnedType = secondType;
        }
    }

    function clearObstacles() {
        obstacles.forEach(obs => obs.el.remove());
        obstacles = [];
        lastSpawnedType = null;
    }

    function checkCollision(obsEl) {
        const dRect = dino.getBoundingClientRect();
        const oRect = obsEl.getBoundingClientRect();
        const padX = 11;
        const padY = 8;

        return !(
            dRect.right - padX < oRect.left + padX ||
            dRect.left + padX > oRect.right - padX ||
            dRect.bottom - padY < oRect.top + padY ||
            dRect.top + padY > oRect.bottom - padY
        );
    }

    function gameLoop(timestamp) {
        if (!gameActive) return;

        if (!lastFrameTime) lastFrameTime = timestamp;
        const dt = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
        lastFrameTime = timestamp;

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
            spriteAnimTimer += dt;
            if (spriteAnimTimer >= 0.1) {
                spriteAnimTimer = 0;
                currentFrameIndex = (currentFrameIndex + 1) % runFrames.length;
                const f = runFrames[currentFrameIndex];
                setDinoSprite(f.col, f.row);
            }
        }

        nextSpawnTimer -= dt;
        if (nextSpawnTimer <= 0) {
            spawnObstacle();
            const minGap = Math.max(0.9, 1.65 - score * 0.028);
            const randomExtra = Math.max(0.55, 0.85 - score * 0.01);
            nextSpawnTimer = minGap + Math.random() * randomExtra;
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.x -= obs.speed * dt;
            obs.el.style.left = `${obs.x}px`;

            if (checkCollision(obs.el)) {
                lastObstacleType = obs.type;
                handleLifeLost();
                return;
            }

            if (obs.x < -120) {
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
        pauseHelicopterTimer();
        gameArea.classList.add('paused');

        if (lives <= 0) {
            const totalDuration = Date.now() - gameStartTime;
            saveScore(score, totalDuration);
        }

        playDeathBounce(() => {
            if (lives > 0) {
                document.getElementById('remainingLives').textContent = lives;
                document.getElementById('lifeLostMessage').style.display = 'block';
            } else {
                showGameOverScreen();
            }
        });
    }

    document.getElementById("closePopup").addEventListener("click", () => {
        clearDeathBounce();
        document.getElementById("lifeLostMessage").style.display = "none";
        clearObstacles();
        setDinoScale(1);
        dinoBottom = GROUND_Y;
        dino.style.bottom = `${GROUND_Y}px`;
        setDinoSprite(0, 2);
        isJumping = false;
        gameArea.classList.remove('paused');

        gameActive = true;
        lastFrameTime = 0;
        nextSpawnTimer = 1.1;
        if (!isHeliInSky) scheduleHelicopter();
        animationFrameId = requestAnimationFrame(gameLoop);
    });

    function getCrashMessage(type) {
        const messages = {
            laurea: [
                "🎓 Hai preso la laurea... almeno qui, visto che nella vita reale non succederà mai!",
                "🎓 Complimenti Dottore! Peccato che fuori dalle Scotte ti manchino ancora 18 esami!",
                "🎓 Laureato al primo tentativo! Svegliati, era solo un'allucinazione da sessione!",
                "🎓 Hai centrato la laurea in pieno: l'unico modo in cui la vedrai quest'anno!",
                "🎓 Continua a collezionare le foglie degli altri",
                "🎓 La laurea rimarrà solo un sogno"
            ],
            barella: [
                "🏥 Travolto da una barella in corsa!",
                "🏥 Ti ha colpito una barella in corsa",
                "🏥 Hai perso, chiama il 2222",
                "🏥 Hai vinto un codice rosso in PS"
            ],
            siringa: [
                "💉 Punto da una siringa a tradimento!",
                "💉 Corri dalla Montagnani",
                "💉 Stai piangendo perché hai perso? Bolo di fisiologica in vena per reidratare"
            ],
            libri: [
                "📚 Schiacciato dal mattoncino di anatomia",
                "📚 Torna al prossimo appello",
                "📚 Il Netter ti ha fatto lo sgambetto"
            ]
        };

        const pool = messages[type] || messages.siringa;
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function showGameOverScreen() {
        const gameOverText = document.getElementById('gameOverText');
        const gameOverReason = document.getElementById('gameOverReason');
        const gameOverImage = document.getElementById('gameOverImage');
        const restartButton = document.getElementById('restartGame');

        document.getElementById('gameOverScreen').style.display = 'block';
        gameOverText.textContent = `Game Over! Punteggio: ${score}`;
        gameOverReason.textContent = isChallengeExpired()
            ? "Tempo scaduto: punteggio non valido per la classifica."
            : getCrashMessage(lastObstacleType);
        gameOverImage.style.display = 'none';
        restartButton.style.display = 'block';
    }

    function startGame() {
        if (gameActive || introActive) return;

        incrementLocalAttempts(playerName);

        clearDeathBounce();
        lives = 3;
        cactusCount = 0;
        consecutiveJumps = 0;
        jumpCount = 0;
        lastSpawnedType = null;
        dinoBottom = GROUND_Y;
        velocityY = 0;
        isJumping = false;
        lastFrameTime = 0;
        nextSpawnTimer = 1.4;

        updateLivesDisplay();
        updateScore(0);
        clearObstacles();
        clearHelicopters();
        clearIntroSequence();
        gameArea.classList.remove('paused');

        startScreen.style.display = 'none';
        leaderboard.style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        gameArea.style.display = 'block';

        if (!hasPlayedIntro) {
            playBarIntro();
        } else {
            launchExternalRun();
        }
    }

    function resetGame() {
        gameActive = false;
        clearDeathBounce();
        cancelAnimationFrame(animationFrameId);
        clearObstacles();
        clearHelicopters();
        clearIntroSequence();
        gameArea.classList.remove('paused');

        document.getElementById('gameOverScreen').style.display = 'none';
        gameArea.style.display = 'none';
        jumpButton.style.display = 'none';
        startScreen.style.display = 'flex';
        leaderboard.style.display = 'block';
        updateLeaderboard();
    }

    document.getElementById('restartGame').addEventListener('click', resetGame);

    function formatFirstName(raw) {
        const cleaned = raw
            .replace(/[.#$\[\]\/0-9_!?"@%^&*()+=<>~`\\|;:]/g, "")
            .trim();

        if (!cleaned) return "";
        return (cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase()).slice(0, 18);
    }

    function formatLastName(raw) {
        const cleaned = raw
            .replace(/[.#$\[\]\/0-9_!?"@%^&*()+=<>~`\\|;:]/g, "")
            .replace(/\s+/g, " ")
            .trim();

        if (!cleaned) return "";

        return cleaned
            .split(" ")
            .map(word => {
                if (word.includes("'")) {
                    return word
                        .split("'")
                        .map(part => part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : "")
                        .join("'");
                }
                return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
            })
            .join(" ")
            .slice(0, 24);
    }

    function updateLeaderboard() {
        const top10Query = query(ref(db, "leaderboard_medicina"), orderByChild("score"), limitToLast(10));

        get(top10Query).then((snapshot) => {
            const locked = isChallengeExpired();
            let html = locked
                ? "<h2>🏆 Classifica Finale MedSi27 🏆</h2>"
                : "<h2>🏆 Top 10 MedSi27 🏆</h2>";

            if (snapshot.exists()) {
                const entries = [];
                snapshot.forEach((child) => {
                    const val = child.val();
                    const sc = typeof val === "object" ? val.score : val;
                    entries.push({ name: child.key, score: sc });
                });
                entries.sort((a, b) => b.score - a.score);

                const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
                entries.forEach((entry, i) => {
                    html += `<p>${medals[i]} ${entry.name} - <strong>${entry.score}</strong> pt</p>`;
                });
            } else {
                html += "<p>Nessun punteggio</p>";
            }

            if (locked) {
                html += `<p style="color:#ff8a80; font-size:11px; margin-top:6px;">🔒 Classifica bloccata</p>`;
            }

            leaderboard.innerHTML = html;
            if (splashLeaderboardBody) splashLeaderboardBody.innerHTML = html;
        }).catch((error) => {
            console.error("Errore Firebase Leaderboard:", error);
            const errHtml = "<p>Classifica non disponibile</p>";
            leaderboard.innerHTML = errHtml;
            if (splashLeaderboardBody) splashLeaderboardBody.innerHTML = errHtml;
        });
    }

    function logCheatAndAlert(name, attemptedScore, durationMs, uid, reason) {
        const logId = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        const logRef = ref(db, `cheat_logs/${logId}`);
        set(logRef, {
            player: name || "Sconosciuto",
            score: Number(attemptedScore) || 0,
            duration: Math.round(Number(durationMs) || 0),
            jumps: Number(jumpCount) || 0,
            uid: uid || "no-uid",
            reason: reason,
            timestamp: new Date().toLocaleString("it-IT")
        }).catch(() => {});

        alert("🚨 Ci hai provato, ma non ci sei riuscito!\nIl tuo tentativo è stato registrato.");
    }

    async function saveScore(finalScore, durationMs) {
        if (!playerName || finalScore <= 0) return;
        if (isChallengeExpired()) return;

        let uid = currentUid || (auth.currentUser && auth.currentUser.uid);
        if (!uid) {
            try {
                const cred = await signInAnonymously(auth);
                uid = cred.user.uid;
                currentUid = uid;
            } catch (err) {
                console.error("Impossibile autenticare per salvare:", err);
                return;
            }
        }

        // Controllo anti-manomissione locale (es. punteggio modificato da console)
        if (!verifyScoreIntegrity() || jumpCount < finalScore * 0.7 || durationMs < finalScore * 820) {
            logCheatAndAlert(playerName, finalScore, durationMs, uid, "Manomissione client (score/salti/durata incoerenti)");
            return;
        }

        const localAttempts = Math.max(1, getLocalAttempts(playerName));
        const playerRef = ref(db, "leaderboard_medicina/" + playerName);

        get(playerRef).then((snapshot) => {
            if (isChallengeExpired()) return;

            const existing = snapshot.exists() ? snapshot.val() : null;
            const oldBest = existing
                ? (typeof existing === "object" ? existing.score : existing)
                : 0;
            const prevDbAttempts = existing && typeof existing === "object" && existing.attempts
                ? existing.attempts
                : 0;

            if (finalScore > oldBest) {
                set(playerRef, {
                    score: finalScore,
                    duration: Math.round(durationMs),
                    attempts: Math.max(localAttempts, prevDbAttempts + 1),
                    jumps: jumpCount,
                    uid: uid
                }).then(() => updateLeaderboard())
                  .catch((err) => {
                      console.error("Errore salvataggio punteggio:", err);
                      logCheatAndAlert(playerName, finalScore, durationMs, uid, "Rifiutato dalle regole Firebase (" + err.code + ")");
                  });
            }
        }).catch((err) => console.error("Errore lettura record:", err));
    }

    startButton.addEventListener("click", () => {
        const rawFirst = firstNameInput.value.trim();
        if (/\s/.test(rawFirst)) {
            alert("Nel campo Nome inserisci solo il tuo nome (senza spazi)!");
            firstNameInput.focus();
            return;
        }

        const formattedFirst = formatFirstName(rawFirst);
        const formattedLast = formatLastName(lastNameInput.value);

        if (formattedFirst.length < 2) {
            alert("Inserisci un Nome valido (almeno 2 lettere)!");
            firstNameInput.focus();
            return;
        }

        if (formattedLast.replace(/\s+/g, "").length < 2) {
            alert("Inserisci un Cognome valido (es. Rossi o Di Martino)!");
            lastNameInput.focus();
            return;
        }

        firstNameInput.value = formattedFirst;
        lastNameInput.value = formattedLast;
        playerName = `${formattedFirst} ${formattedLast}`;
        startGame();
    });

    // Avvio inizializzazioni
    updateLivesDisplay();
    initArcadeSplash();
    startCountdown();
    updateLeaderboard();
})();
