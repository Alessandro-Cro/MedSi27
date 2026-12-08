* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 0;
    font-family: Arial, sans-serif;
    background-color: #090d16;
    color: #fff;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100vw;
    height: 100dvh;
    flex-direction: column;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
}

#rotateWarning {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.96);
    color: white;
    z-index: 9999;
    justify-content: center;
    align-items: center;
    text-align: center;
    font-size: 1.4rem;
    padding: 20px;
}

@media screen and (max-width: 900px) and (orientation: portrait) {
    #rotateWarning {
        display: flex;
    }
}

/* --- SCHERMATA ARCADE INIZIALE --- */
#arcadeSplash {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at center, #121826 0%, #06090f 100%);
    color: #fff;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 500;
    font-family: 'Courier New', Courier, monospace;
    text-align: center;
    padding: 20px;
}

.arcade-scanlines {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
        to bottom,
        rgba(255, 255, 255, 0.03) 0px,
        rgba(255, 255, 255, 0.03) 2px,
        transparent 2px,
        transparent 4px
    );
    pointer-events: none;
}

.arcade-box {
    max-width: 560px;
    width: 100%;
    border: 3px solid #00e5ff;
    box-shadow: 0 0 25px rgba(0, 229, 255, 0.35), inset 0 0 15px rgba(0, 229, 255, 0.2);
    border-radius: 12px;
    padding: 22px 20px;
    background: rgba(9, 13, 22, 0.94);
    position: relative;
    z-index: 2;
}

.arcade-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
    padding: 0 6px;
}

.arcade-tag {
    color: #80d8ff;
    font-size: 0.9rem;
    font-weight: bold;
    letter-spacing: 1.5px;
}

#splashHighScoreBtn {
    background: rgba(255, 234, 0, 0.14);
    color: #ffea00;
    border: 1.5px solid #ffea00;
    border-radius: 6px;
    padding: 5px 12px;
    font-family: 'Courier New', Courier, monospace;
    font-size: 0.9rem;
    font-weight: bold;
    cursor: pointer;
    transition: background 0.15s, transform 0.1s;
}

#splashHighScoreBtn:hover {
    background: rgba(255, 234, 0, 0.28);
}

#splashHighScoreBtn:active {
    transform: scale(0.96);
}

#splashScoreModal {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 600;
    padding: 20px;
}

.splash-modal-content {
    background: #0d1320;
    border: 2px solid #ffea00;
    box-shadow: 0 0 25px rgba(255, 234, 0, 0.35);
    border-radius: 12px;
    padding: 22px 28px;
    max-width: 360px;
    width: 100%;
    color: #fff;
    text-align: center;
}

.splash-modal-content h2 {
    color: #ffea00;
    margin: 0 0 12px 0;
    font-size: 1.2rem;
}

.splash-modal-content p {
    margin: 6px 0;
    font-size: 0.95rem;
}

#closeSplashScoreBtn {
    margin-top: 14px;
    background: #ffea00;
    color: #111;
    border: none;
    border-radius: 6px;
    padding: 8px 20px;
    font-family: 'Courier New', Courier, monospace;
    font-weight: bold;
    cursor: pointer;
}

.arcade-title {
    font-size: clamp(1.7rem, 5vw, 2.5rem);
    color: #ffea00;
    text-shadow: 3px 3px 0px #d50000;
    margin: 0 0 18px 0;
    letter-spacing: 2px;
}

.arcade-loader-wrap {
    width: 80%;
    height: 16px;
    border: 2px solid #00e5ff;
    margin: 0 auto 12px auto;
    padding: 2px;
    border-radius: 4px;
}

.arcade-loader-bar {
    width: 0%;
    height: 100%;
    background: linear-gradient(90deg, #00e676, #00e5ff);
    transition: width 0.2s linear;
}

.arcade-status {
    font-size: 0.9rem;
    color: #80d8ff;
    margin: 6px 0 16px 0;
}

/* Tasto PRESS START sempre visibile e cliccabile con effetto pulsante arcade */
#arcadeEnterBtn {
    background: #ffea00;
    color: #111;
    font-family: 'Courier New', Courier, monospace;
    font-weight: bold;
    font-size: 1.25rem;
    padding: 12px 30px;
    border: 2px solid #fff59d;
    border-radius: 8px;
    cursor: pointer;
    box-shadow: 0 6px 0 #b28900, 0 0 16px rgba(255, 234, 0, 0.5);
    margin-bottom: 14px;
    transition: transform 0.08s, box-shadow 0.08s;
}

.arcade-press {
    animation: arcadeButtonPulse 0.9s ease-in-out infinite alternate;
}

@keyframes arcadeButtonPulse {
    0% {
        transform: translateY(0px) scale(1);
        box-shadow: 0 6px 0 #b28900, 0 0 14px rgba(255, 234, 0, 0.45);
        background-color: #ffea00;
    }
    100% {
        transform: translateY(3px) scale(0.97);
        box-shadow: 0 3px 0 #b28900, 0 0 24px rgba(255, 234, 0, 0.85);
        background-color: #fff176;
    }
}

#arcadeEnterBtn:active {
    animation: none;
    transform: translateY(5px);
    box-shadow: 0 1px 0 #b28900;
}

.arcade-credit {
    margin: 10px 0 0 0;
    font-size: 0.85rem;
    color: #00e676;
    letter-spacing: 1px;
}

/* --- MENU PRINCIPALE SU SFONDO SCURO --- */
#startScreen {
    width: 100%;
    height: 100dvh;
    background: radial-gradient(circle at center, #121826 0%, #06090f 100%);
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 16px;
}

#startScreen h1 {
    font-size: clamp(1.8rem, 4.5vw, 2.6rem);
    color: #ffea00;
    text-shadow: 2px 2px 0px #d50000;
    margin: 0 0 10px 0;
}

#countdownBox {
    background: rgba(0, 229, 255, 0.12);
    border: 1.5px solid #00e5ff;
    color: #e0f7fa;
    padding: 7px 18px;
    border-radius: 20px;
    font-size: 0.95rem;
    font-weight: bold;
    margin-bottom: 12px;
    box-shadow: 0 0 12px rgba(0, 229, 255, 0.2);
    display: inline-flex;
    align-items: center;
    gap: 8px;
}

#countdownTimer {
    color: #ffea00;
    font-family: 'Courier New', Courier, monospace;
    font-size: 1.05rem;
}

#orientationMessage {
    font-size: 14px;
    color: #ff8a80;
    margin: 0 0 12px 0;
    max-width: 380px;
}

#playerName {
    padding: 10px 14px;
    font-size: 16px;
    border-radius: 6px;
    border: 2px solid #00e5ff;
    background-color: #141c2b;
    color: #ffffff;
    text-align: center;
    width: 270px;
    outline: none;
}

#playerName::placeholder {
    color: #90a4ae;
}

#playerName:focus {
    border-color: #ffea00;
    box-shadow: 0 0 10px rgba(255, 234, 0, 0.35);
}

.menu-buttons {
    display: flex;
    gap: 10px;
    margin-top: 12px;
}

#startButton {
    padding: 10px 26px;
    font-size: 1.1rem;
    background-color: #00c853;
    color: #06090f;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    box-shadow: 0 3px 0 #009624;
}

#startButton:hover {
    background-color: #00e676;
}

#fullscreenButton {
    padding: 10px 18px;
    font-size: 15px;
    background-color: #00b0ff;
    color: #06090f;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    box-shadow: 0 3px 0 #0081cb;
}

#fullscreenButton:hover {
    background-color: #40c4ff;
}

.menu-credit {
    margin-top: 14px;
    font-size: 12px;
    color: #00e676;
    font-family: 'Courier New', Courier, monospace;
}

#leaderboard {
    position: absolute;
    top: 12px;
    right: 12px;
    background: rgba(13, 19, 32, 0.92);
    border: 1.5px solid #00e5ff;
    box-shadow: 0 0 15px rgba(0, 229, 255, 0.2);
    color: white;
    padding: 12px 18px;
    border-radius: 8px;
    font-size: 13px;
    z-index: 10;
}

#leaderboard h2 {
    margin: 0 0 6px 0;
    font-size: 15px;
    text-align: center;
    color: #ffea00;
}

#leaderboard p {
    margin: 3px 0;
}

/* --- AREA DI GIOCO RESPONSIVE --- */
#gameArea {
    width: 92%;
    max-width: 880px;
    height: 320px;
    border: 2px solid #00e5ff;
    box-shadow: 0 0 25px rgba(0, 229, 255, 0.25);
    overflow: hidden;
    position: relative;
    margin: 0 auto;
    background: linear-gradient(to bottom, #7ec8e3 0%, #bce3f5 62%, #e6f4fa 100%);
    display: none;
    touch-action: manipulation;
}

/* Adattamento automatico a schermo intero su smartphone in orizzontale */
@media screen and (max-width: 950px) and (orientation: landscape) {
    #gameArea {
        width: 100vw;
        max-width: 100vw;
        height: 100dvh;
        border: none;
        box-shadow: none;
        margin: 0;
    }

    #leaderboard {
        top: 6px;
        right: 6px;
        padding: 8px 12px;
        font-size: 11px;
    }

    #leaderboard h2 {
        font-size: 12px;
    }

    #startScreen h1 {
        font-size: 1.6rem;
        margin-bottom: 4px;
    }

    #orientationMessage {
        display: none;
    }
}

/* CONGELA TUTTE LE ANIMAZIONI CSS QUANDO SI PERDE UNA VITA O AL GAME OVER */
#gameArea.paused * {
    animation-play-state: paused !important;
}

/* --- HUD ARCADE (CUORI PIXEL-ART + PUNTI 8-BIT) --- */
#scoreArea {
    position: absolute;
    top: 12px;
    left: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    padding: 0 18px;
    z-index: 15;
    pointer-events: none;
}

#livesContainer {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.pixel-heart {
    width: 26px;
    height: 24px;
    display: block;
    shape-rendering: crispEdges;
    filter: drop-shadow(2px 2px 0px #090d16);
}

#score {
    font-family: 'Press Start 2P', 'Courier New', monospace;
    font-size: clamp(0.85rem, 2.2vw, 1.1rem);
    color: #ffea00;
    letter-spacing: 1px;
    text-shadow:
        2px 2px 0px #090d16,
        -1px -1px 0px #090d16,
        1px -1px 0px #090d16,
        -1px 1px 0px #090d16,
        0px 3px 0px #b71c1c;
}

/* --- SCENA INTRODUTTIVA: BAR CON ENZO --- */
#barIntroScene {
    position: absolute;
    inset: 0;
    background-image: url('images/bar.jpeg');
    background-size: 100% 100%;
    background-position: center bottom;
    z-index: 12;
}

/* Enzo ingrandito dietro il bancone a sinistra */
#enzoSprite {
    position: absolute;
    bottom: 25%;
    left: 18%;
    width: 154px;
    height: 154px;
    background-image: url('images/enzo.png');
    background-size: 400% 200%;
    background-position: 0% 0%;
    background-repeat: no-repeat;
    clip-path: inset(0 0 28% 0);
    z-index: 13;
}

#barDialogue {
    position: absolute;
    top: 48px;
    left: 28%;
    background: rgba(13, 19, 32, 0.94);
    color: #ffea00;
    border: 2px solid #00e5ff;
    border-radius: 12px;
    padding: 8px 16px;
    font-size: 0.95rem;
    font-weight: bold;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45);
    z-index: 14;
}

/* --- TRANSIZIONE A MURO TRA BAR E ESTERNO --- */
#wallTransition {
    position: absolute;
    top: 0;
    left: 100%;
    width: 100%;
    height: 100%;
    background: repeating-linear-gradient(
        90deg,
        #37474f 0px,
        #37474f 38px,
        #263238 38px,
        #263238 42px
    );
    border-left: 10px solid #00e5ff;
    border-right: 10px solid #00e5ff;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 20;
    pointer-events: none;
}

.wall-door-badge {
    background: #0d1320;
    color: #ffea00;
    padding: 12px 24px;
    border-radius: 8px;
    border: 3px solid #00e5ff;
    font-family: 'Press Start 2P', 'Courier New', monospace;
    font-size: 0.95rem;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
}

#wallTransition.wipe-active {
    animation: wallWipeAcross 1.35s ease-in-out forwards;
}

@keyframes wallWipeAcross {
    0%   { left: 100%; }
    42%  { left: 0%; }
    58%  { left: 0%; }
    100% { left: -105%; }
}

/* --- 1. NUVOLE LENTE IN SECONDO PIANO --- */
#cloudsLayer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 150px;
    pointer-events: none;
    z-index: 1;
}

.bg-cloud {
    position: absolute;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 50px;
    left: 105%;
}

.bg-cloud::before,
.bg-cloud::after {
    content: "";
    position: absolute;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 50%;
}

.cloud-1 {
    top: 24px;
    width: 86px;
    height: 26px;
    animation: driftClouds 28s linear infinite;
}
.cloud-1::before { width: 38px; height: 38px; top: -18px; left: 14px; }
.cloud-1::after  { width: 28px; height: 28px; top: -11px; left: 42px; }

.cloud-2 {
    top: 62px;
    width: 68px;
    height: 22px;
    opacity: 0.75;
    animation: driftClouds 36s linear infinite;
    animation-delay: -12s;
}
.cloud-2::before { width: 30px; height: 30px; top: -14px; left: 10px; }
.cloud-2::after  { width: 22px; height: 22px; top: -9px; left: 32px; }

.cloud-3 {
    top: 38px;
    width: 78px;
    height: 24px;
    opacity: 0.8;
    animation: driftClouds 32s linear infinite;
    animation-delay: -23s;
}
.cloud-3::before { width: 34px; height: 34px; top: -16px; left: 12px; }
.cloud-3::after  { width: 25px; height: 25px; top: -10px; left: 38px; }

@keyframes driftClouds {
    from { left: 105%; }
    to   { left: -120px; }
}

/* --- 2. CIELO E PEGASO 2 IN VOLO --- */
#sky {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 140px;
    pointer-events: none;
    z-index: 3;
}

.helicopter {
    position: absolute;
    top: 18px;
    width: 145px;
    height: 54px;
    background-image: url('images/pegaso2.png');
    background-size: 200% 200%;
    background-repeat: no-repeat;
    pointer-events: none;
    z-index: 3;
}

.helicopter.dir-right {
    left: -165px;
    animation: flyHeliRight 6.5s linear forwards, rotorRight 0.14s steps(1) infinite;
}

.helicopter.dir-left {
    left: 105%;
    animation: flyHeliLeft 6.5s linear forwards, rotorLeft 0.14s steps(1) infinite;
}

@keyframes rotorRight {
    0%, 49% { background-position: 0% 0%; }
    50%, 100% { background-position: 100% 0%; }
}

@keyframes rotorLeft {
    0%, 49% { background-position: 0% 100%; }
    50%, 100% { background-position: 100% 100%; }
}

@keyframes flyHeliRight {
    0%   { left: -165px; transform: translateY(0px); }
    50%  { transform: translateY(5px); }
    100% { left: 105%; transform: translateY(0px); }
}

@keyframes flyHeliLeft {
    0%   { left: 105%; transform: translateY(0px); }
    50%  { transform: translateY(5px); }
    100% { left: -165px; transform: translateY(0px); }
}

/* --- 3. CONTESTO VISIVO + OSPEDALE LE SCOTTE INTERO SULLA COLLINA --- */
#bgHillFar {
    position: absolute;
    bottom: 32px;
    left: -5%;
    width: 110%;
    height: 115px;
    background: linear-gradient(to bottom, #9ccc65 0%, #7cb342 100%);
    border-radius: 55% 45% 0 0 / 38% 48% 0 0;
    pointer-events: none;
    z-index: 1;
}

#hospitalBg {
    position: absolute;
    bottom: 56px;
    right: 4%;
    width: 380px;
    height: 142px;
    background-image: url('images/lescottine.png');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: bottom right;
    opacity: 0.96;
    pointer-events: none;
    z-index: 3;
}

#bgMeadow {
    position: absolute;
    bottom: 32px;
    left: 0;
    width: 100%;
    height: 26px;
    background: linear-gradient(to bottom, #7cb342 0%, #558b2f 100%);
    border-top: 2px solid #9ccc65;
    pointer-events: none;
    z-index: 2;
}

/* --- 4. VIALE / MARCIAPIEDE IN PRIMO PIANO --- */
#ground {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 32px;
    background: #8d8d8d;
    border-top: 4px solid #dcdcdc;
    z-index: 4;
}

/* IL MEDICO (piedi appoggiati direttamente sul marciapiede a bottom: 24px) */
#dino {
    position: absolute;
    bottom: 24px;
    left: 10%;
    width: 48px;
    height: 60px;
    background-image: url('images/doc1.png');
    background-size: 144px 360px;
    background-position: 0px -120px;
    background-repeat: no-repeat;
    transform: scaleX(-1);
    image-rendering: pixelated;
    z-index: 14;
}

/* OSTACOLI SUL VIALE */
.cactus {
    position: absolute;
    bottom: 24px;
    z-index: 4;
    background-image: url('images/cactus-sprite.png');
    background-size: 576px 128px;
}

.cactus.small {
    width: 64px;
    height: 64px;
    background-position: -192px 0;
}

.cactus.large {
    width: 64px;
    height: 64px;
    background-position: 0 0;
}

.cactus.wide {
    width: 64px;
    height: 64px;
    background-position: -320px 0;
}

.cactus.ultrafast {
    width: 64px;
    height: 64px;
    background-position: -256px 0;
}

#jumpButton {
    position: absolute;
    z-index: 15;
    bottom: 12px;
    right: 12px;
    padding: 16px 32px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    display: none;
    font-size: 1rem;
    font-weight: bold;
}

#gameOverScreen {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    z-index: 25;
    background: rgba(9, 13, 22, 0.94);
    border: 2px solid #00e5ff;
    color: white;
    padding: 20px 28px;
    border-radius: 10px;
    min-width: 260px;
}

#gameOverImage {
    width: 200px;
    margin: 20px 0;
}

#restartGame {
    background-color: #00c853;
    color: #06090f;
    border: none;
    padding: 10px 22px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    border-radius: 5px;
    margin-top: 10px;
}

#restartGame:hover {
    background-color: #00e676;
}

.popup {
    display: none;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: #0d1320;
    border: 2px solid #00e5ff;
    color: #fff;
    padding: 20px 26px;
    border-radius: 10px;
    box-shadow: 0px 0px 16px rgba(0, 229, 255, 0.35);
    z-index: 1000;
    text-align: center;
}

.popup button {
    margin-top: 12px;
    padding: 8px 18px;
    background-color: #00b0ff;
    color: #06090f;
    font-weight: bold;
    border: none;
    border-radius: 5px;
    cursor: pointer;
}
