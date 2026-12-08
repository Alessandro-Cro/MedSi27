import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getDatabase, ref, set, get, query, orderByChild, limitToLast } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

(() => {
    // =========================================================================
    // DATA SCADENZA SFIDA (Modifica questa data quando decidi la chiusura!)
    // Formato: "AAAA-MM-GGTHH:MM:SS"
    // =========================================================================
    const DEADLINE_DATE = "2026-12-20T23:59:59";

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
    const playerNameInput = document.getElementById('playerName');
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
    let hasPlayedIntro = false; // L'intro con Enzo viene eseguita una sola volta alla prima partita!
    let introTimers = [];
    let introRunFrameId = null;

    let playerName = "";
    let lives = 3;
    let score = 0;
    let shadowScore = 13;
    let gameStartTime = 0;

    // Fisica del salto
    const GROUND_Y = 32;
    let dinoBottom = GROUND_Y;
    let velocityY = 0;
    const GRAVITY = -0.68;
    const JUMP_FORCE = 11.5;
    let isJumping = false;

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

    // Dimensioni sprite medico (48x60 fuori, 72x90 nel bar)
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

    function setDeadPose() {
        dinoBottom = GROUND_Y - 5;
        dino.style.bottom = `${dinoBottom}px`;
        setDinoSprite(2, 5, 2);
    }

    // --- 1. PRECARICAMENTO REALE ASSET + SPLASH SCREEN ARCADE ---
    function initArcadeSplash() {
        const assetsToPreload = [
            'images/bar.jpeg',
            'images/enzo.png',
            'images/doc1.png',
            'images/lescottine.png',
            'images/pegaso2.png',
            'images/cactus-sprite.png'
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
                enterMainMenu();
            }
        });
    }

    // --- 2. CONTO ALLA ROVESCIA ---
    function isChallengeExpired() {
        return Date.now() >= new Date(DEADLINE_DATE).getTime();
    }

    function startCountdown() {
        const targetTime = new Date(DEADLINE_DATE).getTime();

        function updateTimer() {
            const now = Date.now();
            const diff = targetTime - now;

            if (diff <= 0) {
                countdownTimerEl.textContent = "SFIDA TERMINATA!";
                countdownTimerEl.style.color = "#ff5252";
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
    function setEnzoFrame(col, row) {
        const xPct = (col / 3) * 100;
        const yPct = row * 100;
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

        // Ripristina scala normale 1x (48x60px) sul viale esterno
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
        nextSpawnTimer = 1.1;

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
        const enzoSize = Math.round(areaH * 0.36); // ~115px su desktop, proporzionato su mobile

        // Enzo posizionato più in alto sopra il piano del bancone a sinistra
        enzoSprite.style.bottom = `${Math.round(areaH * 0.42)}px`;
        enzoSprite.style.left = '17%';
        enzoSprite.style.width = `${enzoSize}px`;
        enzoSprite.style.height = `${enzoSize}px`;

        // Dottore ingrandito (scala 1.5x = 72x90px) e alzato davanti al bancone
        setDinoScale(1.5);
        const baseDoctorY = Math.round(areaH * 0.14);
        dino.style.left = '33%';
        dino.style.bottom = `${baseDoctorY}px`;
        dino.style.transform = 'scaleX(1)';
        setDinoSprite(1, 1); // Rivolto verso di noi

        // 1. (0.0s) Enzo prepara il caffè
        setEnzoFrame(0, 0);
        barDialogue.textContent = '☕ Enzo: "Ecco il tuo caffè!"';

        // 2. (0.8s) Il dottore si gira di schiena verso Enzo e Enzo porge la tazzina
        introTimers.push(setTimeout(() => {
            setDinoSprite(1, 0);
            setEnzoFrame(2, 0);
        }, 800));

        // 3. (1.6s) Animazione Slurp!
        introTimers.push(setTimeout(() => {
            setEnzoFrame(1, 1);
            barDialogue.textContent = '☕ *Slurp!* Che carica!';
            setDinoSprite(0, 5);
            dino.style.bottom = `${baseDoctorY + 4}px`;
        }, 1600));

        introTimers.push(setTimeout(() => {
            dino.style.bottom = `${baseDoctorY}px`;
            setDinoSprite(1, 0);
        }, 2350));

        // 4. (2.7s) Salutiamo Enzo ed Enzo risaluta
        introTimers.push(setTimeout(() => {
            setDinoSprite(0, 5);
            setEnzoFrame(3, 1);
            barDialogue.textContent = '👋 Enzo: "Ciao, corri fuori dalle Scotte!"';
        }, 2700));

        // 5. (3.8s) Il dottore si gira verso destra ed esce di corsa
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

                // Quando arriva al 64% parte la transizione a muro scorrevole (1.35s)
                if (runX >= 64 && !wallTriggered) {
                    wallTriggered = true;
                    wallTransition.style.animationDuration = '1.35s';
                    wallTransition.classList.add('wipe-active');

                    // A metà transizione (675ms): ferma la corsa nel bar e prepara il viale esterno!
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
                    }, 675));

                    introTimers.push(setTimeout(() => {
                        launchExternalRun();
                    }, 1350));
                }

                if (!wallTriggered && runX < 105) {
                    introRunFrameId = requestAnimationFrame(runOutOfBar);
                } else if (wallTriggered && introRunFrameId) {
                    // Continua a correre solo finché il muro non copre lo schermo
                    introRunFrameId = requestAnimationFrame(runOutOfBar);
                }
            }

            introRunFrameId = requestAnimationFrame(runOutOfBar);
        }, 3800));
    }

    // --- FUNZIONI DI GIOCO ---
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

    function jump(e) {
        if (e) e.preventDefault();
        if (!gameActive || introActive || isJumping) return;

        isJumping = true;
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

    // --- OSTACOLI ---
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
            const minGap = Math.max(0.85, 1.3 - score * 0.005);
            nextSpawnTimer = minGap + Math.random() * 0.9;
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.x -= obs.speed * dt;
            obs.el.style.left = `${obs.x}px`;

            if (checkCollision(obs.el)) {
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
        pauseHelicopterTimer();
        gameArea.classList.add('paused');
        setDeadPose();

        if (lives > 0) {
            document.getElementById('remainingLives').textContent = lives;
            document.getElementById('lifeLostMessage').style.display = 'block';
        } else {
            const totalDuration = Date.now() - gameStartTime;
            saveScore(score, totalDuration);
            showGameOverScreen();
        }
    }

    document.getElementById("closePopup").addEventListener("click", () => {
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
        nextSpawnTimer = 1.0;
        if (!isHeliInSky) scheduleHelicopter();
        animationFrameId = requestAnimationFrame(gameLoop);
    });

    function showGameOverScreen() {
        const gameOverText = document.getElementById('gameOverText');
        const gameOverReason = document.getElementById('gameOverReason');
        const gameOverImage = document.getElementById('gameOverImage');
        const restartButton = document.getElementById('restartGame');

        document.getElementById('gameOverScreen').style.display = 'block';
        gameOverText.textContent = `Game Over! Punteggio: ${score}`;
        gameOverReason.textContent = isChallengeExpired() ? "Tempo scaduto: punteggio non valido per la classifica." : "";
        gameOverImage.style.display = 'none';
        restartButton.style.display = 'block';
    }

    function startGame() {
        if (gameActive || introActive) return;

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
        clearHelicopters();
        clearIntroSequence();
        gameArea.classList.remove('paused');

        startScreen.style.display = 'none';
        leaderboard.style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        gameArea.style.display = 'block';

        // Esegue l'intro al bar con Enzo solo la prima volta; al "Rigioca" parte subito!
        if (!hasPlayedIntro) {
            playBarIntro();
        } else {
            launchExternalRun();
        }
    }

    function resetGame() {
        gameActive = false;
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

    // --- FIREBASE CLASSIFICA TOP 5 ---
    function sanitizeName(name) {
        return name.replace(/[.#$\[\]\/]/g, "").trim().slice(0, 15);
    }

    function updateLeaderboard() {
        const top5Query = query(ref(db, "leaderboard_medicina"), orderByChild("score"), limitToLast(5));

        get(top5Query).then((snapshot) => {
            let html = "<h2>🏆 Top 5 MedSi27 🏆</h2>";
            if (snapshot.exists()) {
                const entries = [];
                snapshot.forEach((child) => {
                    const val = child.val();
                    const sc = typeof val === "object" ? val.score : val;
                    entries.push({ name: child.key, score: sc });
                });
                entries.sort((a, b) => b.score - a.score);

                const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
                entries.forEach((entry, i) => {
                    html += `<p>${medals[i]} ${entry.name} - <strong>${entry.score}</strong> pt</p>`;
                });
            } else {
                html += "<p>Nessun punteggio</p>";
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

    function saveScore(finalScore, durationMs) {
        if (!playerName || finalScore <= 0) return;
        if (isChallengeExpired()) return;
        if (!verifyScoreIntegrity()) return;

        const playerRef = ref(db, "leaderboard_medicina/" + playerName);
        get(playerRef).then((snapshot) => {
            const oldBest = snapshot.exists()
                ? (typeof snapshot.val() === "object" ? snapshot.val().score : snapshot.val())
                : 0;

            if (finalScore > oldBest) {
                set(playerRef, {
                    score: finalScore,
                    duration: Math.round(durationMs)
                }).then(() => updateLeaderboard())
                  .catch((err) => console.error("Errore salvataggio punteggio:", err));
            }
        }).catch((err) => console.error("Errore lettura record:", err));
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

    // Avvio inizializzazioni
    initArcadeSplash();
    startCountdown();
    updateLeaderboard();
})();
