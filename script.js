// --- KONFIGURASI DAN DATA ---
var translations = {
    'id': {
        'title': 'Batu-Kertas-Gunting',
        'player_label': 'Pemain (Anda)',
        'computer_label': 'Komputer',
        'choose_prompt': 'Pilih:',
        'reset_button': 'Ulangi Permainan',
        'initial_message': 'Ayo, tentukan pilihanmu!',
        'message_win': 'ANDA MENANG!',
        'message_lose': 'ANDA KALAH!',
        'message_tie': 'SERI!',
        'message_thinking': 'KOMPUTER BERPIKIR...',
        'message_summary': 'Anda: [P1] vs Komputer: [P2]'
    },
    'en': {
        'title': 'Rock-Paper-Scissors',
        'player_label': 'Player (You)',
        'computer_label': 'Computer',
        'choose_prompt': 'Choose:',
        'reset_button': 'Reset Game',
        'initial_message': 'Make your move!',
        'message_win': 'YOU WIN!',
        'message_lose': 'YOU LOSE!',
        'message_tie': 'TIE!',
        'message_thinking': 'COMPUTER IS THINKING...',
        'message_summary': 'You: [P1] vs Computer: [P2]'
    }
};

var currentLang = 'id'; 
var playerScore = 0;
var computerScore = 0;
var choices = ['rock', 'paper', 'scissors'];
var choiceIcons = {
    'rock': '🪨', 
    'paper': '📄', 
    'scissors': '✂️'
};

var ANIMATION_DURATION = 1200; 
var ANIMATION_INTERVAL = 80;    

// --- AMBIL ELEMEN DOM ---
var appTitleEl = document.getElementById('app-title');
var playerScoreEl = document.getElementById('player-score');
var computerScoreEl = document.getElementById('computer-score');
var resultMessageEl = document.getElementById('result-message');
var playerIconEl = document.getElementById('player-icon');
var computerIconEl = document.getElementById('computer-icon');
var playerVisualEl = document.getElementById('player-visual');
var computerVisualEl = document.getElementById('computer-visual');
var roundInfoEl = document.getElementById('round-info'); 
var choiceButtons = document.querySelectorAll('.choice-btn');
var resetButton = document.getElementById('reset-btn');
var langButtons = document.querySelectorAll('.lang-btn');

var animationIntervalId = null; 


// ------------------------------------------------------------------
// FUNGSI TRANSLASI
// ------------------------------------------------------------------

function setLanguage(lang) {
    currentLang = lang;
    var langData = translations[lang];

    // Terjemahkan elemen berdasarkan data-key
    document.querySelectorAll('[data-key]').forEach(function(el) {
        var key = el.getAttribute('data-key');
        if (langData[key]) {
            el.textContent = langData[key];
        }
    });

    // Perbarui judul halaman
    if (appTitleEl) {
         appTitleEl.textContent = langData['title'] + ' | Game Mode';
    }

    // Perbarui styling tombol bahasa aktif
    langButtons.forEach(function(btn) {
        if (btn.getAttribute('data-lang') === lang) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Perbarui pesan hasil yang sedang ditampilkan
    var resultClass = resultMessageEl.className;
    if (resultClass.includes('initial')) {
        resetGame(); 
    } else {
        // Jika sedang menampilkan hasil akhir (win/lose/tie)
        var currentResultKey = resultClass.includes('win') ? 'message_win' : 
                               resultClass.includes('lose') ? 'message_lose' : 
                               resultClass.includes('tie') ? 'message_tie' : null;
        if (currentResultKey) {
            resultMessageEl.textContent = langData[currentResultKey];
        }
        
        // Coba perbarui round info summary
        if (!roundInfoEl.classList.contains('pending-message') && roundInfoEl.innerHTML.includes('vs')) {
             var parts = roundInfoEl.innerHTML.match(/<strong>(.*?)<\/strong>/g);
             if (parts && parts.length === 2) {
                 var p1Choice = parts[0].replace(/<\/?strong>/g, '');
                 var p2Choice = parts[1].replace(/<\/?strong>/g, '');
                 var summaryMessage = langData['message_summary'];
                 summaryMessage = summaryMessage.replace('[P1]', p1Choice).replace('[P2]', p2Choice);
                 roundInfoEl.innerHTML = summaryMessage;
             }
        }
    }
}

// ------------------------------------------------------------------
// FUNGSI GAME CORE
// ------------------------------------------------------------------

/**
 * Mengaktifkan atau menonaktifkan tombol interaksi.
 */
function toggleButtons(isDisabled) {
    choiceButtons.forEach(function(button) {
        button.disabled = isDisabled;
        button.classList.toggle('disabled', isDisabled);
    });
    resetButton.disabled = isDisabled;
}

/**
 * Menghasilkan pilihan acak untuk komputer.
 */
function getComputerChoice() {
    var randomIndex = Math.floor(Math.random() * choices.length);
    return choices[randomIndex];
}

/**
 * Membandingkan pilihan pemain dan komputer.
 */
function determineWinner(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) {
        return 'tie';
    } else if (
        (playerChoice === 'rock' && computerChoice === 'scissors') ||
        (playerChoice === 'paper' && computerChoice === 'rock') ||
        (playerChoice === 'scissors' && computerChoice === 'paper')
    ) {
        return 'win';
    } else {
        return 'lose';
    }
}

/**
 * Memulai animasi rolling komputer.
 */
function startRollAnimation(playerChoice) {
    toggleButtons(true); // Kunci input pemain
    
    // Set ikon pemain dan tampilkan status loading pada ikon komputer
    playerIconEl.textContent = choiceIcons[playerChoice];
    computerIconEl.textContent = '...'; 
    
    // Hapus visualisasi batas (win/lose border) dari putaran sebelumnya
    playerVisualEl.classList.remove('win', 'lose', 'tie');
    computerVisualEl.classList.remove('win', 'lose', 'tie');

    // Tampilkan pesan "BERPIKIR" pada elemen round-info
    roundInfoEl.textContent = translations[currentLang]['message_thinking'];
    roundInfoEl.classList.add('pending-message');
    
    // Mulai animasi rolling
    animationIntervalId = setInterval(function() {
        var randomIndex = Math.floor(Math.random() * choices.length);
        computerIconEl.textContent = choiceIcons[choices[randomIndex]];
    }, ANIMATION_INTERVAL);
}

/**
 * Mengupdate skor dan pesan hasil di UI.
 */
function updateGame(playerChoice, computerChoice, result) {
    var message;
    var summaryMessage = translations[currentLang]['message_summary'];

    // 1. Update Skor dan Tentukan Pesan
    if (result === 'win') {
        playerScore++;
        message = translations[currentLang]['message_win'];
        playerVisualEl.classList.add('win');
        computerVisualEl.classList.add('lose');
    } else if (result === 'lose') {
        computerScore++;
        message = translations[currentLang]['message_lose'];
        playerVisualEl.classList.add('lose');
        computerVisualEl.classList.add('win');
    } else {
        message = translations[currentLang]['message_tie'];
        playerVisualEl.classList.add('tie');
        computerVisualEl.classList.add('tie');
    }

    // 2. Update Skor Teks
    playerScoreEl.textContent = playerScore;
    computerScoreEl.textContent = computerScore;

    // 3. Update Pesan Hasil (menimpa hasil putaran sebelumnya)
    resultMessageEl.classList.remove('initial', 'win', 'lose', 'tie'); 
    resultMessageEl.classList.add(result); 
    resultMessageEl.textContent = message;

    // 4. Update Summary Putaran
    summaryMessage = summaryMessage.replace('[P1]', playerChoice.toUpperCase()).replace('[P2]', computerChoice.toUpperCase());
    roundInfoEl.classList.remove('pending-message');
    roundInfoEl.innerHTML = summaryMessage;
    
    // Set ikon komputer ke hasil final
    computerIconEl.textContent = choiceIcons[computerChoice];
}

/**
 * Menjalankan satu putaran permainan.
 */
function playRound(playerChoice) {
    // 1. Mulai animasi
    startRollAnimation(playerChoice);

    // 2. Tunda eksekusi logika game
    setTimeout(function() {
        // 3. Hentikan animasi
        clearInterval(animationIntervalId);

        // 4. Eksekusi logika game sebenarnya
        var computerChoice = getComputerChoice();
        var result = determineWinner(playerChoice, computerChoice);
        updateGame(playerChoice, computerChoice, result);

        // 5. Aktifkan kembali tombol
        toggleButtons(false); 
    }, ANIMATION_DURATION);
}

/**
 * Mengatur ulang permainan ke kondisi awal.
 */
function resetGame() {
    playerScore = 0;
    computerScore = 0;
    playerScoreEl.textContent = playerScore;
    computerScoreEl.textContent = computerScore;
    
    // Reset Ikon dan Visualisasi
    playerIconEl.textContent = '?';
    computerIconEl.textContent = '?';
    playerVisualEl.classList.remove('win', 'lose', 'tie');
    computerVisualEl.classList.remove('win', 'lose', 'tie');
    
    // Reset Pesan
    roundInfoEl.textContent = '';
    
    resultMessageEl.classList.remove('win', 'lose', 'tie', 'pending');
    resultMessageEl.classList.add('initial');
    resultMessageEl.textContent = translations[currentLang]['initial_message'];
    
    toggleButtons(false); 
}

// ------------------------------------------------------------------
// INIALISASI & EVENT LISTENERS
// ------------------------------------------------------------------

// Event listener untuk tombol pilihan
choiceButtons.forEach(function(button) {
    button.addEventListener('click', function(event) {
        var playerChoice = event.currentTarget.dataset.choice; 
        playRound(playerChoice);
    });
});

// Event listener untuk tombol reset
resetButton.addEventListener('click', resetGame);

// Event listener untuk tombol bahasa
langButtons.forEach(function(button) {
    button.addEventListener('click', function(event) {
        var newLang = event.currentTarget.dataset.lang;
        setLanguage(newLang);
    });
});

// Panggilan awal: Set bahasa default dan mulai game
setLanguage(currentLang);
resetGame();