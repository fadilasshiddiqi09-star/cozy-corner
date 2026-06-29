// ==========================================
// Cozy Corner for Gewa - Application Logic
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const pages = document.querySelectorAll(".page");
    const moodButtons = document.querySelectorAll(".mood-card");
    const backBtn = document.getElementById("global-back-btn");
    
    // Music Controls
    const musicToggle = document.getElementById("music-toggle");
    const bgMusic = document.getElementById("bg-music");
    let isMusicPlaying = false;

    // Sad Page Elements
    const btnHug = document.getElementById("btn-hug");
    const hugOverlay = document.getElementById("hug-overlay");
    const btnCloseHug = document.getElementById("btn-close-hug");
    const affirmationText = document.getElementById("affirmation-text");
    const btnNextAffirmation = document.getElementById("btn-next-affirmation");

    // Angry Page & Game Elements
    const bubbleWrapGrid = document.getElementById("bubble-wrap-grid");
    const bubbleCounter = document.getElementById("bubble-counter");
    const btnResetBubbles = document.getElementById("btn-reset-bubbles");
    let poppedBubblesCount = 0;

    const gameTabs = document.querySelectorAll(".tab-btn");
    const gameContents = document.querySelectorAll(".game-content");
    const tttCells = document.querySelectorAll(".ttt-cell");
    const tttStatusText = document.getElementById("ttt-status-text");
    const btnResetTtt = document.getElementById("btn-reset-ttt");

    // Tired Page Elements
    const breathingIndicator = document.getElementById("breathing-indicator");
    const breathingCircleOuter = document.querySelector(".breathing-circle-outer");
    const breathingText = document.getElementById("breathing-text");
    const comfortText = document.getElementById("comfort-text");
    const btnNextComfort = document.getElementById("btn-next-comfort");

    // Miss Page Elements
    const claimCouponButtons = document.querySelectorAll(".btn-claim-coupon");

    // Particle Trail Container
    const particleContainer = document.getElementById("particle-container");

    // ================= DATA CONTENT =================

    const affirmations = [
        "Gewa, tidak apa-apa untuk merasa sedih. Tapi ingat ya, kamu adalah salah satu orang yang paling spesial buat aku. Aku selalu siap ada di sini buat kamu. ❤️",
        "Gewa cantik, senyum kamu itu bisa bikin duniaku jauh lebih terang tahu! Sini aku kirimin pelukan erat biar sedihnya pelan-pelan hilang. 🥰",
        "Apapun masalah yang lagi Gewa hadapi hari ini, kita lewati bareng-bareng ya. Gewa nggak sendirian kok, ada aku yang selalu dukung. 🧸",
        "Gewa sudah bertahan sejauh ini, kamu hebat banget! Aku kagum banget sama orang se-spesial kamu. 🌸",
        "Ingat ya Gewa, badai hari ini pasti berlalu. Dan aku bakal selalu ada di sini, siap nemenin dan semangatin kamu terus. 🤝",
        "Kamu tahu nggak? Gewa itu lebih kuat dari apa yang kamu pikirkan. Istirahat dulu ya, sedihnya boleh diceritain ke aku. 💕",
        "Nggak perlu pura-pura kuat di depanku. Gewa boleh nangis, boleh ngeluh, aku bakal dengerin semuanya sampai Gewa merasa lega. 🤗"
    ];

    const comfortQuotes = [
        "Tarik napas dalam-dalam, Gewa... Hembuskan perlahan. Buang semua lelahmu hari ini. Kamu sudah berusaha sangat hebat.",
        "Gewa, tubuh kamu butuh istirahat. Kasih jeda sebentar untuk pikiranmu yang berharga ya.",
        "Tutup matamu sebentar, dengerin hembusan napasmu. Kamu aman di sini, dan semuanya akan baik-baik saja. 🌸",
        "Terima kasih ya Gewa sudah berjuang melewati hari yang berat ini. Sekarang waktunya merem manis dan istirahat.",
        "Lelah itu wajar, Gewa. Tapi jangan lupa kalau besok adalah hari yang baru yang penuh kesempatan indah. Rehat dulu ya Gewa. 💤"
    ];

    let currentAffirmationIndex = -1;
    let currentComfortIndex = -1;

    // ================= MUSIC PLAYER LOGIC =================

    function toggleMusic() {
        if (isMusicPlaying) {
            bgMusic.pause();
            musicToggle.classList.remove("playing");
            musicToggle.querySelector(".music-tooltip").innerText = "Nyalakan Musik 🎵";
        } else {
            // Audio Context workaround for browsers
            bgMusic.play().then(() => {
                musicToggle.classList.add("playing");
                musicToggle.querySelector(".music-tooltip").innerText = "Matikan Musik 🔇";
            }).catch(error => {
                console.log("Autoplay dicegah oleh browser. Musik akan berputar setelah interaksi pengguna.");
            });
        }
        isMusicPlaying = !isMusicPlaying;
    }

    musicToggle.addEventListener("click", toggleMusic);

    // Auto-trigger music on first user click to bypass browser restriction
    document.addEventListener("click", function startMusicOnFirstInteraction() {
        if (!isMusicPlaying) {
            bgMusic.play().then(() => {
                isMusicPlaying = true;
                musicToggle.classList.add("playing");
                musicToggle.querySelector(".music-tooltip").innerText = "Matikan Musik 🔇";
            }).catch(() => {});
        }
        document.removeEventListener("click", startMusicOnFirstInteraction);
    }, { once: true });


    // ================= NAVIGATION LOGIC =================

    function navigateToPage(targetPageId) {
        pages.forEach(page => {
            page.classList.remove("active");
        });

        const targetPage = document.getElementById(targetPageId);
        targetPage.classList.add("active");

        // Show/Hide back button
        if (targetPageId === "page-welcome") {
            backBtn.style.display = "none";
        } else {
            backBtn.style.display = "flex";
        }

        // Initialize page-specific behaviors
        if (targetPageId === "page-sad") {
            showNextAffirmation();
        } else if (targetPageId === "page-angry") {
            // Reset to bubble wrap tab by default
            gameTabs.forEach(tab => tab.classList.remove("active"));
            gameTabs[0].classList.add("active");
            gameContents.forEach(content => content.classList.remove("active"));
            gameContents[0].classList.add("active");
            generateBubbleWrap();
            initTicTacToe();
        } else if (targetPageId === "page-tired") {
            startBreathingGuide();
            showNextComfortQuote();
        }
    }

    moodButtons.forEach(button => {
        button.addEventListener("click", () => {
            const mood = button.getAttribute("data-mood");
            navigateToPage(`page-${mood}`);
        });
    });

    backBtn.addEventListener("click", () => {
        navigateToPage("page-welcome");
        // Stop dynamic behaviors when leaving page
        stopBreathingGuide();
    });

    // Game Tabs click listener
    gameTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            gameTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");

            const target = tab.getAttribute("data-target");
            gameContents.forEach(content => {
                if (content.id === target) {
                    content.classList.add("active");
                } else {
                    content.classList.remove("active");
                }
            });
            
            if (target === "game-tictactoe") {
                initTicTacToe();
            } else {
                generateBubbleWrap();
            }
        });
    });


    // ================= PAG 2: SAD PAGE (HUG & AFFIRMATION) =================

    function showNextAffirmation() {
        let nextIndex;
        do {
            nextIndex = Math.floor(Math.random() * affirmations.length);
        } while (nextIndex === currentAffirmationIndex);

        currentAffirmationIndex = nextIndex;
        
        // Sweet fade-out fade-in transition
        affirmationText.style.opacity = 0;
        setTimeout(() => {
            affirmationText.innerText = affirmations[currentAffirmationIndex];
            affirmationText.style.opacity = 1;
        }, 300);
    }

    btnNextAffirmation.addEventListener("click", showNextAffirmation);

    btnHug.addEventListener("click", () => {
        // Trigger vibration if available
        if (navigator.vibrate) {
            navigator.vibrate([150, 100, 150]);
        }
        
        // Show hug overlay modal
        hugOverlay.classList.add("active");

        // Explode hearts confetti
        triggerHeartConfetti();
    });

    btnCloseHug.addEventListener("click", () => {
        hugOverlay.classList.remove("active");
    });


    // ================= PAGE 3: ANGRY PAGE (BUBBLE WRAP) =================

    function generateBubbleWrap() {
        bubbleWrapGrid.innerHTML = "";
        poppedBubblesCount = 0;
        bubbleCounter.innerText = poppedBubblesCount;

        const totalBubbles = 20;
        for (let i = 0; i < totalBubbles; i++) {
            const bubble = document.createElement("div");
            bubble.classList.add("bubble");
            
            // Add click and touchstart events
            bubble.addEventListener("click", (e) => {
                if (!bubble.classList.contains("popped")) {
                    bubble.classList.add("popped");
                    playPopSound();
                    
                    // Tiny phone vibration for tactile feedback
                    if (navigator.vibrate) {
                        navigator.vibrate(25);
                    }

                    poppedBubblesCount++;
                    bubbleCounter.innerText = poppedBubblesCount;

                    // Little heart/sparkle pop effect at click coordinates
                    createPoppingSparkle(e.clientX, e.clientY);

                    // Check if all popped
                    if (poppedBubblesCount === totalBubbles) {
                        setTimeout(() => {
                            confetti({
                                particleCount: 80,
                                spread: 60,
                                origin: { y: 0.7 },
                                colors: ['#ff85a2', '#ffb6c1', '#ffd56b', '#cbb2ff']
                            });
                            alert("Hebat! Gewa berhasil mecahin semua bubble wrap! Rasanya udah mendingan kan? 🫧💖");
                        }, 300);
                    }
                }
            });

            bubbleWrapGrid.appendChild(bubble);
        }
    }

    btnResetBubbles.addEventListener("click", generateBubbleWrap);

    // Synthesize bubble wrap popping sound using Web Audio API (No files needed!)
    function playPopSound() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            // Start at a mid-high frequency, quickly drop pitch
            osc.frequency.setValueAtTime(450, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08);
            
            // Fast volume ramp down
            gain.gain.setValueAtTime(0.25, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.08);
        } catch(e) {
            console.log("AudioContext is not initialized or blocked");
        }
    }


    // ================= TIC-TAC-TOE CINTA GAME =================
    let tttBoard = ["", "", "", "", "", "", "", "", ""];
    let isTttActive = true;
    let tttTurn = "Gewa"; // Gewa (💖) vs Aku (🧸)

    const winningConditions = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    function initTicTacToe() {
        tttBoard = ["", "", "", "", "", "", "", "", ""];
        isTttActive = true;
        tttTurn = "Gewa";
        tttStatusText.innerText = "Giliran Gewa (💖)";
        tttStatusText.style.color = "var(--color-pink-dark)";
        tttStatusText.style.borderColor = "var(--color-pink-light)";
        tttStatusText.style.background = "#fff5f3";
        
        tttCells.forEach(cell => {
            cell.innerText = "";
            cell.classList.remove("taken");
        });
    }

    function checkWin(playerSymbol) {
        return winningConditions.some(condition => {
            return condition.every(index => {
                return tttBoard[index] === playerSymbol;
            });
        });
    }

    function isBoardFull() {
        return tttBoard.every(cell => cell !== "");
    }

    function makeAIMove() {
        if (!isTttActive) return;

        // Find all empty cells
        const emptyIndices = [];
        tttBoard.forEach((cell, index) => {
            if (cell === "") emptyIndices.push(index);
        });

        if (emptyIndices.length === 0) return;

        // Smart-ish/Easy AI: Check if AI can win, or if it can block Gewa. Otherwise pick random.
        let targetIndex = -1;

        // 1. Can AI win in this turn?
        for (let i = 0; i < emptyIndices.length; i++) {
            const idx = emptyIndices[i];
            tttBoard[idx] = "🧸";
            if (checkWin("🧸")) {
                targetIndex = idx;
                tttBoard[idx] = "";
                break;
            }
            tttBoard[idx] = "";
        }

        // 2. Can we block Gewa from winning?
        if (targetIndex === -1) {
            for (let i = 0; i < emptyIndices.length; i++) {
                const idx = emptyIndices[i];
                tttBoard[idx] = "💖";
                if (checkWin("💖")) {
                    targetIndex = idx;
                    tttBoard[idx] = "";
                    break;
                }
                tttBoard[idx] = "";
            }
        }

        // 3. Fallback: random move
        if (targetIndex === -1) {
            const randomIdx = Math.floor(Math.random() * emptyIndices.length);
            targetIndex = emptyIndices[randomIdx];
        }

        // Execute AI move
        tttBoard[targetIndex] = "🧸";
        const cell = tttCells[targetIndex];
        cell.innerText = "🧸";
        cell.classList.add("taken");

        // Sound effect (different pitch than bubble wrap)
        playGameSound(300, 0.1);

        if (checkWin("🧸")) {
            tttStatusText.innerText = "Aku menang! Tapi hadiahnya tetep buat Gewa kok... 🎁🧸";
            tttStatusText.style.color = "var(--text-main)";
            tttStatusText.style.borderColor = "var(--color-purple-light)";
            tttStatusText.style.background = "#fdfafd";
            isTttActive = false;
            return;
        }

        if (isBoardFull()) {
            tttStatusText.innerText = "Seri! Kita emang sehati dan cocok banget... 💕";
            tttStatusText.style.color = "var(--color-purple-dark)";
            tttStatusText.style.borderColor = "var(--color-purple-light)";
            tttStatusText.style.background = "#fdfafd";
            isTttActive = false;
            return;
        }

        // Return turn to Gewa
        tttTurn = "Gewa";
        tttStatusText.innerText = "Giliran Gewa (💖)";
        tttStatusText.style.color = "var(--color-pink-dark)";
        tttStatusText.style.borderColor = "var(--color-pink-light)";
        tttStatusText.style.background = "#fff5f3";
    }

    function playGameSound(freq, duration) {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            
            gain.gain.setValueAtTime(0.15, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + duration);
        } catch(e) {}
    }

    tttCells.forEach(cell => {
        cell.addEventListener("click", () => {
            if (!isTttActive || tttTurn !== "Gewa") return;

            const index = parseInt(cell.getAttribute("data-index"));

            if (tttBoard[index] === "") {
                // Execute Gewa's move
                tttBoard[index] = "💖";
                cell.innerText = "💖";
                cell.classList.add("taken");

                // Sound effect
                playGameSound(600, 0.1);

                if (navigator.vibrate) {
                    navigator.vibrate(15);
                }

                if (checkWin("💖")) {
                    tttStatusText.innerText = "Gewa Menang! 🏆 Bener kan, kamu selalu menangin hatiku... 🥰";
                    tttStatusText.style.color = "var(--color-pink-dark)";
                    tttStatusText.style.borderColor = "var(--color-pink-light)";
                    tttStatusText.style.background = "#fff5f3";
                    isTttActive = false;

                    // Explode confetti
                    confetti({
                        particleCount: 100,
                        spread: 70,
                        origin: { y: 0.6 }
                    });
                    return;
                }

                if (isBoardFull()) {
                    tttStatusText.innerText = "Seri! Kita emang sehati dan cocok banget... 💕";
                    tttStatusText.style.color = "var(--color-purple-dark)";
                    tttStatusText.style.borderColor = "var(--color-purple-light)";
                    tttStatusText.style.background = "#fdfafd";
                    isTttActive = false;
                    return;
                }

                // AI Turn
                tttTurn = "AI";
                tttStatusText.innerText = "Giliran Aku (🧸)...";
                tttStatusText.style.color = "var(--color-purple-dark)";
                tttStatusText.style.borderColor = "var(--color-purple-light)";
                tttStatusText.style.background = "#fdfafd";

                // Simulate AI thinking delay
                setTimeout(makeAIMove, 600);
            }
        });
    });

    btnResetTtt.addEventListener("click", initTicTacToe);


    // ================= PAGE 4: TIRED PAGE (BREATHING) =================

    let breathingInterval;
    let breathingCycleState = 0; // 0 = inhale, 1 = hold, 2 = exhale

    function startBreathingGuide() {
        stopBreathingGuide(); // Reset previous loops
        
        breathingCycleState = 0;
        runBreathingCycle();

        // 4 seconds inhale -> 4 seconds hold/exhale loop
        breathingInterval = setInterval(() => {
            runBreathingCycle();
        }, 4000);
    }

    function runBreathingCycle() {
        if (breathingCycleState === 0) {
            // Inhale
            breathingCircleOuter.className = "breathing-circle-outer inhale";
            breathingText.innerText = "Tarik Napas... 🌸";
            breathingText.style.color = "var(--text-main)";
            breathingCycleState = 1;
        } else {
            // Exhale
            breathingCircleOuter.className = "breathing-circle-outer exhale";
            breathingText.innerText = "Hembuskan... 🌬️";
            breathingText.style.color = "var(--color-purple-dark)";
            breathingCycleState = 0;
        }
    }

    function stopBreathingGuide() {
        clearInterval(breathingInterval);
        breathingCircleOuter.className = "breathing-circle-outer";
        breathingText.innerText = "Mulai 🧘‍♀️";
    }

    function showNextComfortQuote() {
        let nextIndex;
        do {
            nextIndex = Math.floor(Math.random() * comfortQuotes.length);
        } while (nextIndex === currentComfortIndex);

        currentComfortIndex = nextIndex;

        comfortText.style.opacity = 0;
        setTimeout(() => {
            comfortText.innerText = comfortQuotes[currentComfortIndex];
            comfortText.style.opacity = 1;
        }, 300);
    }

    btnNextComfort.addEventListener("click", showNextComfortQuote);


    // ================= PAGE 5: MISS PAGE (COUPONS) =================

    claimCouponButtons.forEach(button => {
        button.addEventListener("click", (e) => {
            const card = button.closest(".coupon-card");
            const couponName = card.getAttribute("data-coupon-name");
            
            // Mark as claimed
            card.classList.add("claimed");
            button.innerText = "Telah Diklaim 🎟️";
            button.disabled = true;

            // Explode confetti
            confetti({
                particleCount: 120,
                spread: 80,
                origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
            });

            // Create WhatsApp Share Link dynamically
            // Pre-fill text with coupon description to claim
            const waMessage = encodeURIComponent(`Hai! Aku baru aja nge-klaim kupon dari website kamu: *[${couponName}]* 🎟️✨. Kapan nih bisa ditukerin? 😄`);
            
            // target WA API with phone number
            const waLink = document.createElement("a");
            waLink.href = `https://api.whatsapp.com/send?phone=6281384248290&text=${waMessage}`;
            waLink.target = "_blank";
            waLink.rel = "noopener noreferrer";
            waLink.className = "wa-share-link";
            waLink.innerHTML = `
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style="vertical-align: middle;">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.02-5.11-2.885-6.974C16.526 1.849 14.06 .827 11.432.827c-5.442 0-9.866 4.42-9.87 9.86-.001 1.776.47 3.514 1.365 5.085L1.882 20.89l5.056-1.326.01.006z"/>
                </svg>
                <span>Kirim ke WA 💬</span>
            `;

            // Append it to the coupon card container after button
            const rightContainer = card.querySelector(".coupon-right");
            rightContainer.appendChild(waLink);
        });
    });


    // ================= CURSOR PARTICLE TRAIL (HEART PARTICLES) =================

    let lastParticleTime = 0;

    function createHeartParticle(x, y) {
        const now = Date.now();
        // Limit frequency of particle creation to avoid lag on mobile
        if (now - lastParticleTime < 80) return;
        lastParticleTime = now;

        const particle = document.createElement("span");
        particle.classList.add("heart-particle");
        particle.innerText = Math.random() > 0.5 ? "❤️" : "🌸";

        // Random offset movement direction
        const moveX = (Math.random() - 0.5) * 80;
        const moveY = -(Math.random() * 50 + 50);
        const rotateDeg = (Math.random() - 0.5) * 180;

        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        
        // Inject variables into css values
        particle.style.setProperty("--mx", `${moveX}px`);
        particle.style.setProperty("--my", `${moveY}px`);
        particle.style.setProperty("--mr", `${rotateDeg}deg`);

        particleContainer.appendChild(particle);

        // Remove element after animation finishes
        setTimeout(() => {
            particle.remove();
        }, 1500);
    }

    // Touch track for HP mobile
    window.addEventListener("touchmove", (e) => {
        if (e.touches && e.touches[0]) {
            createHeartParticle(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });

    // Mouse move track for testing on Desktop
    window.addEventListener("mousemove", (e) => {
        createHeartParticle(e.clientX, e.clientY);
    });


    // ================= EXTRA UTILITY: CONFETTI & SPARKS =================

    function triggerHeartConfetti() {
        const duration = 2.5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 25, spread: 360, ticks: 50, zIndex: 300 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 20 * (timeLeft / duration);
            // heart shapes are not built-in, but we can do pastel colors confetti
            confetti(Object.assign({}, defaults, { 
                particleCount, 
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#ff85a2', '#ffb6c1', '#ffe17d']
            }));
            confetti(Object.assign({}, defaults, { 
                particleCount, 
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#ff85a2', '#ffb6c1', '#ffe17d']
            }));
        }, 250);
    }

    function createPoppingSparkle(x, y) {
        for (let i = 0; i < 4; i++) {
            const spark = document.createElement("span");
            spark.style.position = "fixed";
            spark.style.left = `${x}px`;
            spark.style.top = `${y}px`;
            spark.style.fontSize = "12px";
            spark.style.pointerEvents = "none";
            spark.style.zIndex = "99";
            spark.innerText = "✨";
            
            const dx = (Math.random() - 0.5) * 50;
            const dy = (Math.random() - 0.5) * 50;
            
            spark.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0 }
            ], {
                duration: 500,
                easing: 'ease-out'
            });

            document.body.appendChild(spark);
            setTimeout(() => spark.remove(), 500);
        }
    }
});
