document.addEventListener('DOMContentLoaded', () => {
    // --- DATABASE ---
    const CANDIDATES = [
        { id: 1, name: "Reti Alfianti S", photo: "img/calon1.png" },
        { id: 2, name: "Arum Elvina P", photo: "img/calon2.png" },
        { id: 3, name: "Viona Zulfa A", photo: "img/calon3.png" },
        { id: 4, name: "M Farid Abdulloh", photo: "img/calon4.png" }
    ];

    const ORIGINAL_TOPICS = [
        "HIMA Keperawatan harus lebih fokus pada kegiatan akademik daripada kegiatan sosial.",
        "Ketua HIMA wajib menjadi contoh dalam praktik keperawatan holistik, bukan hanya secara teori.",
        "Kepemimpinan yang humanis lebih dibutuhkan daripada yang tegas dan otoriter dalam organisasi HIMA.",
        "HIMA Keperawatan harus lebih aktif menyuarakan isu-isu kesehatan masyarakat secara publik.",
        "Program kerja HIMA wajib disusun berdasarkan hasil survei kebutuhan mahasiswa, bukan hanya pengurus.",
        "HIMA Keperawatan seharusnya membentuk divisi khusus untuk isu kesehatan mental mahasiswa."
    ];
    // --- STATE APLIKASI ---
    let gameState = {};

    // Di dalam DOMContentLoaded

    // --- Definisi Variabel DOM (tambahkan ini) ---
    const toggleHistoryBtn = document.getElementById('toggle-history-btn');
    const historyContainer = document.querySelector('.history-container');

    // --- Logika untuk Toggle Panel Riwayat ---
    toggleHistoryBtn.addEventListener('click', (event) => {
        // Hentikan event agar tidak memicu listener 'document' di bawah
        event.stopPropagation(); 
        historyContainer.classList.toggle('visible');
    });

    // (Opsional tapi sangat direkomendasikan) 
    // Sembunyikan panel jika pengguna mengklik di luar area panel
    document.addEventListener('click', (event) => {
        // Jika panel terlihat DAN yang diklik bukan bagian dari panel
        if (historyContainer.classList.contains('visible') && !historyContainer.contains(event.target)) {
            historyContainer.classList.remove('visible');
        }
    });

// ... sisa kode JavaScript Anda ...

    // --- ELEMEN DOM ---
    const proTrack = document.getElementById('pro-track');
    const contraTrack = document.getElementById('contra-track');
    const gachaLawanBtn = document.getElementById('gacha-lawan-button');
    const gachaMosiBtn = document.getElementById('gacha-mosi-button');
    const nextRoundBtn = document.getElementById('next-round-button');
    const resetBtn = document.getElementById('reset-button');
    const mosiSpinner = document.getElementById('mosi-spinner');
    const lawanSelectionDiv = document.getElementById('lawan-selection');
    const mosiSelectionDiv = document.getElementById('mosi-selection');
    const finalResultDiv = document.getElementById('final-result');
    const endScreenDiv = document.getElementById('end-screen');
    const instructionText = document.getElementById('instruction-text');
    const roundTitle = document.getElementById('round-title');
    const historyLog = document.getElementById('history-log');
    const mosiModal = document.getElementById('mosi-modal');
    const modalMosiText = document.getElementById('modal-mosi-text');
    const closeModalButton = document.getElementById('close-modal-button');
    
    // --- FUNGSI HELPER & STATE ---
    const playSound = (soundElement) => soundElement && soundElement.play().catch(e => console.error(e));
    const saveState = () => localStorage.setItem('debateGameState', JSON.stringify(gameState));
    
    function loadState() {
        const savedState = localStorage.getItem('debateGameState');
        if (savedState) {
            gameState = JSON.parse(savedState);
            return true;
        }
        return false;
    }

    function generateMatchups(candidates) {
        const pairs = [];
        for (let i = 0; i < candidates.length; i++) {
            for (let j = i + 1; j < candidates.length; j++) {
                pairs.push([candidates[i], candidates[j]]);
            }
        }
        return pairs;
    }
    
    // =========================================================================
// PERBAIKAN FINAL: FUNGSI BARU UNTUK MEMBUAT JADWAL YANG BENAR-BENAR ADIL
// =================================G========================================
function generateFairSchedule(candidates) {
    // 1. Ambil 3 calon pertama, sisakan 1 calon terakhir sebagai "jangkar"
    let p = candidates.slice(0, 3); 
    const anchor = candidates[3];
    const schedule = [];

    // 2. Buat jadwal untuk 3 babak pertama
    // Babak 1: Calon terakhir vs Calon pertama
    // Babak 2: Dua calon sisanya
    schedule.push([anchor, p[0]]);
    schedule.push([p[1], p[2]]);
    
    // 3. "Putar" posisi 3 calon pertama untuk membuat babak selanjutnya
    // Calon di posisi 2 pindah ke 0, 0 ke 1, 1 ke 2
    p = [p[2], p[0], p[1]]; 
    schedule.push([anchor, p[0]]);
    schedule.push([p[1], p[2]]);
    
    // 4. Lakukan putaran sekali lagi untuk 2 babak terakhir
    p = [p[2], p[0], p[1]];
    schedule.push([anchor, p[0]]);
    schedule.push([p[1], p[2]]);

    // 5. Acak urutan "pasangan babak" (0-1, 2-3, 4-5) agar tidak monoton
    const finalShuffledSchedule = [];
    const roundPairs = [[schedule[0], schedule[1]], [schedule[2], schedule[3]], [schedule[4], schedule[5]]];
    const shuffledRoundPairs = roundPairs.sort(() => Math.random() - 0.5);
    shuffledRoundPairs.forEach(pair => {
        finalShuffledSchedule.push(pair[0]);
        finalShuffledSchedule.push(pair[1]);
    });

    return finalShuffledSchedule;
}

function initializeNewGame() {
    // Gunakan fungsi penjadwalan yang baru dan sudah pasti benar
    const fairSchedule = generateFairSchedule(CANDIDATES);

    gameState = {
        currentRound: 1,
        availableTopics: [...ORIGINAL_TOPICS],
        shuffledMatchups: fairSchedule, // Menggunakan jadwal yang 100% adil
        history: [],
        currentStage: 'lawan'
    };
    saveState();
}
    
    // --- FUNGSI UTAMA & ALUR ---
    // (Fungsi-fungsi di bawah ini tidak ada perubahan, karena sudah mengambil data dari `shuffledMatchups` yang baru)
    function populateCandidateTracks() {
        const cardWidth = 220;
        const repetitions = 10;
        
        proTrack.innerHTML = '';
        contraTrack.innerHTML = '';

        for (let i = 0; i < repetitions; i++) {
            const shuffledCandidates = [...CANDIDATES].sort(() => Math.random() - 0.5);
            shuffledCandidates.forEach(c => {
                const cardHTML = `<div class="calon-card" data-id="${c.id}"><img src="${c.photo}" alt="${c.name}"><h4>${c.name}</h4></div>`;
                proTrack.innerHTML += cardHTML;
                contraTrack.innerHTML += cardHTML;
            });
        }
        proTrack.style.width = `${CANDIDATES.length * repetitions * cardWidth}px`;
        contraTrack.style.width = `${CANDIDATES.length * repetitions * cardWidth}px`;
    }

    function handleGachaLawan() {
        gachaLawanBtn.disabled = true;
        instructionText.textContent = 'Mengacak lawan...';
        playSound(document.getElementById('gacha-sound'));
    
        const currentMatch = gameState.shuffledMatchups[gameState.currentRound - 1];
        gameState.currentPro = Math.random() < 0.5 ? currentMatch[0] : currentMatch[1];
        gameState.currentContra = gameState.currentPro === currentMatch[0] ? currentMatch[1] : currentMatch[0];
    
        const spin = (track, targetId) => {
            const matchingCards = track.querySelectorAll(`.calon-card[data-id="${targetId}"]`);
            const targetCard = matchingCards[matchingCards.length - 2];
            if (!targetCard) return Promise.resolve();
            const viewport = track.parentElement;
            const cardCenter = targetCard.offsetLeft + targetCard.offsetWidth / 2;
            const viewportCenter = viewport.offsetWidth / 2;
            const finalOffset = cardCenter - viewportCenter;
            track.style.transform = `translateX(-${finalOffset}px)`;
            return new Promise(resolve => track.addEventListener('transitionend', resolve, { once: true }));
        };
    
        Promise.all([spin(proTrack, gameState.currentPro.id), spin(contraTrack, gameState.currentContra.id)]).then(() => {
            
            // ===== PERBAIKAN: HENTIKAN SUARA SHUFFLING DI SINI =====
            const gachaSound = document.getElementById('gacha-sound');
            if (gachaSound) {
                gachaSound.pause(); // Hentikan pemutaran
                gachaSound.currentTime = 0; // Reset durasi ke awal
            }
            // =======================================================
    
            playSound(document.getElementById('reveal-sound-short'));
            instructionText.textContent = 'Lawan telah ditentukan!';
            gachaLawanBtn.disabled = false;
            gachaLawanBtn.textContent = 'LANJUT KE SPIN MOSI';
            gachaLawanBtn.onclick = () => {
                gameState.currentStage = 'mosi';
                saveState();
                updateUI();
            };
        });
    }

    function handleGachaMosi() {
        gachaMosiBtn.disabled = true;
        // Mulai putar suara spinner
        playSound(document.getElementById('spinner-sound'));
    
        const spinnerRepetitions = 5;
        const fullTopicList = Array(spinnerRepetitions).fill(gameState.availableTopics).flat();
        mosiSpinner.innerHTML = '';
        fullTopicList.forEach(topic => mosiSpinner.innerHTML += `<div class="mosi-item">${topic}</div>`);
    
        const targetIndexInOriginal = Math.floor(Math.random() * gameState.availableTopics.length);
        gameState.currentTopic = gameState.availableTopics.splice(targetIndexInOriginal, 1)[0];
    
        const targetFinalIndex = fullTopicList.lastIndexOf(gameState.currentTopic);
        const itemHeight = 50;
        const finalOffset = (targetFinalIndex * itemHeight) + (itemHeight / 2) - (150 / 2);
        mosiSpinner.style.transform = `translateY(-${finalOffset}px)`;
    
        mosiSpinner.addEventListener('transitionend', () => {
            
            // ===== PERBAIKAN: HENTIKAN SUARA SPINNER DI SINI =====
            const spinnerSound = document.getElementById('spinner-sound');
            if (spinnerSound) {
                spinnerSound.pause();
                spinnerSound.currentTime = 0;
            }
            // ====================================================
            
            // Putar suara pengumuman setelah suara spinner berhenti
            playSound(document.getElementById('success-sound'));
            mosiSpinner.querySelectorAll('.mosi-item')[targetFinalIndex].classList.add('active');
            modalMosiText.textContent = gameState.currentTopic;
            mosiModal.classList.remove('hidden');
            
        }, { once: true });
    }
    
    function updateUI() {
        roundTitle.textContent = `Babak ${gameState.currentRound}`;
        updateHistoryLog();

        [lawanSelectionDiv, mosiSelectionDiv, finalResultDiv, endScreenDiv].forEach(div => div.classList.add('hidden'));

        if (gameState.currentStage === 'end') {
            endScreenDiv.classList.remove('hidden');
            return;
        }

        switch (gameState.currentStage) {
            case 'lawan':
                lawanSelectionDiv.classList.remove('hidden');
                instructionText.textContent = 'Klik tombol untuk mengacak lawan debat!';
                gachaLawanBtn.disabled = false;
                gachaLawanBtn.classList.remove('hidden');
                gachaLawanBtn.textContent = 'SPIN LAWAN';
                gachaLawanBtn.onclick = handleGachaLawan;

                proTrack.style.transition = 'none';
                contraTrack.style.transition = 'none';
                proTrack.style.transform = 'translateX(0px)';
                contraTrack.style.transform = 'translateX(0px)';
                setTimeout(() => {
                    const spinDuration = '5s';
                    proTrack.style.transition = `transform ${spinDuration} cubic-bezier(0.2, 0.9, 0.3, 1)`;
                    contraTrack.style.transition = `transform ${spinDuration} cubic-bezier(0.2, 0.9, 0.3, 1)`;
                }, 50);
                break;
            case 'mosi':
                mosiSelectionDiv.classList.remove('hidden');
                gachaMosiBtn.disabled = false;
                instructionText.classList.add('hidden');
                mosiSpinner.style.transition = 'none'; 
                mosiSpinner.style.transform = 'translateY(0px)'; 
                const activeItem = mosiSpinner.querySelector('.mosi-item.active');
                if (activeItem) activeItem.classList.remove('active');
                setTimeout(() => {
                    const duration = '12s';
                    mosiSpinner.style.transition = `transform ${duration} cubic-bezier(0.1, 0.57, 0.1, 1)`;
                }, 50);
                break;
            case 'result':
                finalResultDiv.classList.remove('hidden');
                const resultDisplay = document.getElementById('final-result-display');
                const mosiDisplay = document.getElementById('final-mosi-display');
                resultDisplay.innerHTML = `
                    <div class="result-card">
                        <img src="${gameState.currentPro.photo}" class="pro-border" alt="${gameState.currentPro.name}">
                        <h4 class="position-label pro-text">PRO</h4>
                        <h5 class="name-label">${gameState.currentPro.name}</h5>
                    </div>
                    <div class="vs-text" style="margin-top: 50px;">VS</div>
                    <div class="result-card">
                        <img src="${gameState.currentContra.photo}" class="contra-border" alt="${gameState.currentContra.name}">
                        <h4 class="position-label contra-text">KONTRA</h4>
                        <h5 class="name-label">${gameState.currentContra.name}</h5>
                    </div>
                `;
                mosiDisplay.innerHTML = `Mosi: "<strong>${gameState.currentTopic}</strong>"`;
                nextRoundBtn.classList.remove('hidden');
                break;
        }
    }

    function setupNextRound() {
        if (gameState.currentRound >= ORIGINAL_TOPICS.length) {
            gameState.currentStage = 'end';
        } else {
            gameState.currentRound++;
            gameState.currentStage = 'lawan';
        }
        saveState();
        updateUI();
    }
    
    function updateHistoryLog() {
        if (!gameState.history || gameState.history.length === 0) {
            historyLog.innerHTML = `<p>Belum ada babak yang selesai.</p>`;
        } else {
            historyLog.innerHTML = gameState.history.map(h => 
                `<div><strong>Babak ${h.round}:</strong> ${h.topic} <i>(Pro: ${h.pro}, Kontra: ${h.contra})</i></div>`
            ).join('');
        }
    }

    // --- INISIALISASI ---
    resetBtn.addEventListener('click', () => {
        if (confirm('Apakah Anda yakin ingin mereset semua progres debat?')) {
            localStorage.removeItem('debateGameState');
            window.location.reload();
        }
    });

    gachaLawanBtn.onclick = handleGachaLawan; // <-- UBAH DI SINI
    gachaMosiBtn.addEventListener('click', handleGachaMosi); // Biarkan yang ini
    nextRoundBtn.addEventListener('click', setupNextRound);

    closeModalButton.addEventListener('click', () => {
        mosiModal.classList.add('hidden');
        gameState.history.push({
            round: gameState.currentRound,
            pro: gameState.currentPro.name,
            contra: gameState.currentContra.name,
            topic: gameState.currentTopic
        });
        gameState.currentStage = 'result';
        saveState();
        updateUI();
    });

    if (!loadState()) {
        initializeNewGame();
    }
    populateCandidateTracks();
    updateUI();
});