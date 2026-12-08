function playBarIntro() {
        introActive = true;
        gameActive = false;
        hasPlayedIntro = true;
        jumpButton.style.display = 'none';
        barIntroScene.style.display = 'block';
        wallTransition.classList.remove('wipe-active');

        const areaH = gameArea.clientHeight || 320;
        const enzoSize = Math.round(areaH * 0.38);

        // Enzo abbassato dietro il piano di marmo del bancone
        enzoSprite.style.bottom = `${Math.round(areaH * 0.29)}px`;
        enzoSprite.style.left = '20%';
        enzoSprite.style.width = `${enzoSize}px`;
        enzoSprite.style.height = `${enzoSize}px`;

        // Dottore ingrandito (scala 2.2x = 105x132px) davanti al bancone sul bollino giallo
        setDinoScale(2.2);
        const baseDoctorY = Math.round(areaH * 0.11);
        dino.style.left = '33%';
        dino.style.bottom = `${baseDoctorY}px`;
        dino.style.transform = 'scaleX(1)';
        setDinoSprite(1, 1);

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
            dino.style.bottom = `${baseDoctorY + 5}px`;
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

                if (runX >= 64 && !wallTriggered) {
                    wallTriggered = true;
                    wallTransition.style.animationDuration = '1.35s';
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
                    }, 675));

                    introTimers.push(setTimeout(() => {
                        launchExternalRun();
                    }, 1350));
                }

                if (!wallTriggered && runX < 105) {
                    introRunFrameId = requestAnimationFrame(runOutOfBar);
                } else if (wallTriggered && introRunFrameId) {
                    introRunFrameId = requestAnimationFrame(runOutOfBar);
                }
            }

            introRunFrameId = requestAnimationFrame(runOutOfBar);
        }, 3800));
    }
