// Combined Game State
const gameState = {
    isLoggedIn: false,
    userId: null,
    playerName: 'Guest',
    score: 0,
    currentQuestion: null,
    hearts: 3,
    hints: 5,
    timeLeft: 30,
    timer: null,
    questionsAnswered: 0,
    currentStage: 1,
    questionsToWin: 5,
    stageCompleted: 0,
    cardGameMoves: 15,
    cardGameScore: 0
};

// Memory Game State
const memoryGameState = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    totalPairs: 8,
    canFlip: true
};

// DOM elements
const welcomeScreen = document.getElementById('welcome-screen');
const cardGameScreen = document.getElementById('card-game-screen');
const mathGameScreen = document.getElementById('math-game-screen');
const stageCompleteScreen = document.getElementById('stage-complete-screen');
const gameCompleteScreen = document.getElementById('game-complete-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');

// Authentication screens
const loginScreen = document.getElementById('login-screen');
const registerScreen = document.getElementById('register-screen');

const playerNameDisplay = document.getElementById('player-name');
const scoreDisplay = document.getElementById('score');
const stageDisplay = document.getElementById('stage');
const heartsDisplay = document.getElementById('hearts');
const hintsDisplay = document.getElementById('hints');
const movesCountDisplay = document.getElementById('moves-count');
const timerDisplay = document.getElementById('timer');

const nameInput = document.getElementById('name-input');
const startCardGameBtn = document.getElementById('start-card-game');
const playMathGameBtn = document.getElementById('play-math-game');
const exitCardGameBtn = document.getElementById('exit-card-game');
const backToCardGameBtn = document.getElementById('back-to-card-game');
const backToCardFromStageBtn = document.getElementById('back-to-card-from-stage');

const questionText = document.getElementById('question-text');
const bananaContainer = document.getElementById('banana-container');
const answerInput = document.getElementById('answer-input');
const checkAnswerBtn = document.getElementById('check-answer');
const useHintBtn = document.getElementById('use-hint');
const hintsLeftDisplay = document.getElementById('hints-left');
const feedback = document.getElementById('feedback');

const nextStageBtn = document.getElementById('next-stage');
const playAgainBtn = document.getElementById('play-again');
const restartGameBtn = document.getElementById('restart-game');
const finalScore = document.getElementById('final-score');
const gameOverScore = document.getElementById('game-over-score');
const stageResult = document.getElementById('stage-result');
const movesEarnedDisplay = document.getElementById('moves-earned');
const hintsEarnedDisplay = document.getElementById('hints-earned');

const memoryBoard = document.getElementById('memory-board');
const movesLeftDisplay = document.getElementById('moves-left');
const pairsFoundDisplay = document.getElementById('pairs-found');
const cardScoreDisplay = document.getElementById('card-score');

const viewLeaderboardBtn = document.getElementById('view-leaderboard');
const viewLeaderboardCompleteBtn = document.getElementById('view-leaderboard-complete');
const viewLeaderboardGameoverBtn = document.getElementById('view-leaderboard-gameover');
const backFromLeaderboardBtn = document.getElementById('back-from-leaderboard');
const leaderboardBody = document.getElementById('leaderboard-body');

// Authentication DOM elements
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const playAsGuestBtn = document.getElementById('play-as-guest');
const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const registerUsername = document.getElementById('register-username');
const registerEmail = document.getElementById('register-email');
const registerPassword = document.getElementById('register-password');
const registerConfirmPassword = document.getElementById('register-confirm-password');
const loginFeedback = document.getElementById('login-feedback');
const registerFeedback = document.getElementById('register-feedback');

// Guest warning elements
const guestWarning = document.getElementById('guest-warning');
const loginFromWelcomeBtn = document.getElementById('login-from-welcome');

// Updated initGame function
function initGame() {
    checkAutoLogin();
    setupEventListeners();
    showScreen(loginScreen);
}

// Check if user is already logged in
function checkAutoLogin() {
    const savedUser = localStorage.getItem('mathMasterUser');
    if (savedUser) {
        try {
            const userData = JSON.parse(savedUser);
            loginUser(userData);
        } catch (e) {
            console.error('Error loading saved user:', e);
            localStorage.removeItem('mathMasterUser');
        }
    }
}

// Setup authentication event listeners
function setupAuthEventListeners() {
    loginBtn.addEventListener('click', handleLogin);
    registerBtn.addEventListener('click', handleRegister);
    showRegisterBtn.addEventListener('click', () => showScreen(registerScreen));
    showLoginBtn.addEventListener('click', () => showScreen(loginScreen));
    playAsGuestBtn.addEventListener('click', playAsGuest);
    
    // Allow pressing Enter in login/register forms
    loginUsername.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });
    loginPassword.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });
    registerPassword.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleRegister();
    });
    registerConfirmPassword.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleRegister();
    });
}

// Handle login
function handleLogin() {
    const username = loginUsername.value.trim();
    const password = loginPassword.value;
    
    if (!username || !password) {
        showFeedback(loginFeedback, 'Please enter username and password', 'incorrect');
        return;
    }
    
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            action: 'login',
            username: username,
            password: password
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loginUser(data.user);
            showFeedback(loginFeedback, 'Login successful!', 'correct');
        } else {
            showFeedback(loginFeedback, data.message, 'incorrect');
        }
    })
    .catch(error => {
        console.error('Login error:', error);
        showFeedback(loginFeedback, 'Login failed. Please try again.', 'incorrect');
    });
}

// Handle registration
function handleRegister() {
    const username = registerUsername.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;
    const confirmPassword = registerConfirmPassword.value;
    
    if (!username || !email || !password || !confirmPassword) {
        showFeedback(registerFeedback, 'All fields are required', 'incorrect');
        return;
    }
    
    if (password !== confirmPassword) {
        showFeedback(registerFeedback, 'Passwords do not match', 'incorrect');
        return;
    }
    
    if (password.length < 6) {
        showFeedback(registerFeedback, 'Password must be at least 6 characters', 'incorrect');
        return;
    }
    
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            action: 'register',
            username: username,
            email: email,
            password: password,
            confirm_password: confirmPassword
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showFeedback(registerFeedback, 'Account created successfully! Please login.', 'correct');
            setTimeout(() => showScreen(loginScreen), 1500);
        } else {
            showFeedback(registerFeedback, data.message, 'incorrect');
        }
    })
    .catch(error => {
        console.error('Registration error:', error);
        showFeedback(registerFeedback, 'Registration failed. Please try again.', 'incorrect');
    });
}

// Login user
function loginUser(userData) {
    gameState.isLoggedIn = true;
    gameState.userId = userData.id;
    gameState.playerName = userData.username;
    gameState.score = userData.score;
    gameState.currentStage = userData.current_stage;
    gameState.hearts = userData.hearts;
    gameState.hints = userData.hints;
    gameState.cardGameMoves = userData.card_game_moves;
    gameState.cardGameScore = userData.card_game_score;
    
    // Save user data to localStorage for auto-login
    localStorage.setItem('mathMasterUser', JSON.stringify(userData));
    
    // Update UI
    playerNameDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    updateHintsDisplay();
    updateMovesDisplay();
    
    // Hide guest warning
    if (guestWarning && loginFromWelcomeBtn) {
        guestWarning.style.display = 'none';
        loginFromWelcomeBtn.style.display = 'none';
    }
    
    showScreen(welcomeScreen);
    showLogoutButton();
}

// Update the playAsGuest function
function playAsGuest() {
    gameState.isLoggedIn = false;
    gameState.userId = null;
    gameState.playerName = 'Guest';
    gameState.score = 0;
    gameState.currentStage = 1;
    gameState.hearts = 3;
    gameState.hints = 5;
    gameState.cardGameMoves = 15;
    gameState.cardGameScore = 0;
    
    localStorage.removeItem('mathMasterUser');
    
    playerNameDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    updateHintsDisplay();
    updateMovesDisplay();
    
    // Show guest warning
    if (guestWarning && loginFromWelcomeBtn) {
        guestWarning.style.display = 'block';
        loginFromWelcomeBtn.style.display = 'block';
    }
    
    showScreen(welcomeScreen);
}

// Update the loginUser function to hide guest warnings
function loginUser(userData) {
    gameState.isLoggedIn = true;
    gameState.userId = userData.id;
    gameState.playerName = userData.username;
    gameState.score = userData.score;
    gameState.currentStage = userData.current_stage;
    gameState.hearts = userData.hearts;
    gameState.hints = userData.hints;
    gameState.cardGameMoves = userData.card_game_moves;
    gameState.cardGameScore = userData.card_game_score;
    
    localStorage.setItem('mathMasterUser', JSON.stringify(userData));
    
    playerNameDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    updateHintsDisplay();
    updateMovesDisplay();
    
    // Hide guest warning
    if (guestWarning && loginFromWelcomeBtn) {
        guestWarning.style.display = 'none';
        loginFromWelcomeBtn.style.display = 'none';
    }
    
    showScreen(welcomeScreen);
    showLogoutButton();
}

// Add event listener for login from welcome screen
if (loginFromWelcomeBtn) {
    loginFromWelcomeBtn.addEventListener('click', () => {
        showScreen(loginScreen);
    });
}

// Show feedback message
function showFeedback(element, message, type) {
    element.textContent = message;
    element.className = `feedback ${type}`;
}

// Set up event listeners
function setupEventListeners() {
    setupAuthEventListeners();
    
    // Game navigation
    startCardGameBtn.addEventListener('click', startCardGame);
    playMathGameBtn.addEventListener('click', startMathGame);
    exitCardGameBtn.addEventListener('click', exitCardGame);
    backToCardGameBtn.addEventListener('click', backToCardGame);
    backToCardFromStageBtn.addEventListener('click', backToCardGame);
    
    // Math game
    checkAnswerBtn.addEventListener('click', checkAnswer);
    useHintBtn.addEventListener('click', useHint);
    nextStageBtn.addEventListener('click', nextStage);
    playAgainBtn.addEventListener('click', resetGame);
    restartGameBtn.addEventListener('click', resetGame);
    
    // Leaderboard
    viewLeaderboardBtn.addEventListener('click', showLeaderboard);
    viewLeaderboardCompleteBtn.addEventListener('click', showLeaderboard);
    viewLeaderboardGameoverBtn.addEventListener('click', showLeaderboard);
    backFromLeaderboardBtn.addEventListener('click', backFromLeaderboard);
    
    // Allow pressing Enter to submit answer
    answerInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
}

// Start the card game
function startCardGame() {
    const name = nameInput.value.trim();
    if (name) {
        gameState.playerName = name;
        savePlayerData();
    } else {
        gameState.playerName = 'Guest';
    }
    
    playerNameDisplay.textContent = gameState.playerName;
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    updateHintsDisplay();
    updateMovesDisplay();
    
    initializeMemoryGame();
    showScreen(cardGameScreen);
}

// Start the math game
function startMathGame() {
    if (!gameState.isLoggedIn) {
        alert('Please login to play math games and earn more moves!');
        showScreen(loginScreen);
        return;
    }
    
    loadQuestion();
    showScreen(mathGameScreen);
}

// Exit card game
function exitCardGame() {
    if (confirm('Are you sure you want to exit the game? Your progress will be saved.')) {
        savePlayerData();
        showScreen(welcomeScreen);
    }
}

// Back to card game from math game
function backToCardGame() {
    savePlayerData();
    showScreen(cardGameScreen);
}

// Update hearts display
function updateHeartsDisplay() {
    let heartsHTML = '';
    for (let i = 0; i < gameState.hearts; i++) {
        heartsHTML += '❤️';
    }
    heartsDisplay.innerHTML = heartsHTML;
}

// Update hints display
function updateHintsDisplay() {
    hintsDisplay.textContent = gameState.hints;
    hintsLeftDisplay.textContent = gameState.hints;
}

// Update moves display
function updateMovesDisplay() {
    movesCountDisplay.textContent = gameState.cardGameMoves;
    movesLeftDisplay.textContent = gameState.cardGameMoves;
}

// Use a hint
function useHint() {
    if (gameState.hints <= 0) {
        feedback.textContent = 'No hints left! Complete math stages to earn more.';
        feedback.className = 'feedback incorrect';
        return;
    }

    if (!gameState.currentQuestion) {
        return;
    }

    gameState.hints--;
    updateHintsDisplay();
    
    // Show hint based on question type
    if (gameState.currentQuestion.image) {
        feedback.textContent = `Hint: Look carefully at the image and count!`;
    } else {
        const answer = gameState.currentQuestion.answer;
        const hintRange = Math.max(1, Math.floor(answer * 0.3)); // 30% range hint
        
        if (answer <= 5) {
            feedback.textContent = `Hint: The answer is a small number between ${Math.max(1, answer - hintRange)} and ${answer + hintRange}`;
        } else {
            feedback.textContent = `Hint: The answer is between ${Math.max(1, answer - hintRange)} and ${answer + hintRange}`;
        }
    }
    
    feedback.className = 'feedback correct';
    savePlayerData();
}

// Start timer for current question
function startTimer() {
    gameState.timeLeft = 30;
    timerDisplay.textContent = gameState.timeLeft;
    timerDisplay.className = '';
    
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        timerDisplay.textContent = gameState.timeLeft;
        
        // Visual feedback for low time
        if (gameState.timeLeft <= 10) {
            timerDisplay.className = 'timer-warning';
        }
        if (gameState.timeLeft <= 5) {
            timerDisplay.className = 'timer-danger';
        }
        
        // Time's up
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            timeUp();
        }
    }, 1000);
}

// Handle time up
function timeUp() {
    feedback.textContent = 'Time\'s up! ❌';
    feedback.className = 'feedback incorrect';
    
    // Lose a heart for timeout
    loseHeart();
    
    setTimeout(() => {
        if (gameState.hearts > 0) {
            loadQuestion();
        }
    }, 1500);
}

// Lose a heart
function loseHeart() {
    gameState.hearts--;
    updateHeartsDisplay();
    
    if (gameState.hearts <= 0) {
        gameOver();
    }
}

// Game over (lose)
function gameOver() {
    clearInterval(gameState.timer);
    gameOverScore.textContent = `Your score: ${gameState.score}`;
    saveScoreToLeaderboard();
    showScreen(gameOverScreen);
}

// Player wins
function playerWins() {
    clearInterval(gameState.timer);
    finalScore.textContent = `Your final score: ${gameState.score}`;
    saveScoreToLeaderboard();
    showScreen(gameCompleteScreen);
}

// Load a question
function loadQuestion() {
    // Clear previous feedback
    feedback.textContent = '';
    feedback.className = 'feedback';
    
    // Reset answer input
    answerInput.value = '';
    answerInput.focus();
    
    // Show loading state
    questionText.textContent = 'Loading question...';
    bananaContainer.innerHTML = '';
    
    // Start timer
    startTimer();
    
    // Determine difficulty based on stage
    let difficulty = 'easy';
    if (gameState.currentStage >= 3) difficulty = 'medium';
    if (gameState.currentStage >= 5) difficulty = 'hard';
    
    // Try to fetch from API first
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            stage: gameState.currentStage,
            difficulty: difficulty
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            gameState.currentQuestion = data.question;
            displayQuestion(data.question);
        } else {
            generateFallbackQuestion();
        }
    })
    .catch(error => {
        console.error('Error fetching question:', error);
        generateFallbackQuestion();
    });
}

// Generate fallback question when API fails
function generateFallbackQuestion() {
    let question;
    
    switch(gameState.currentStage) {
        case 1: // Basic Addition & Subtraction
            const num1 = Math.floor(Math.random() * 10) + 1;
            const num2 = Math.floor(Math.random() * 10) + 1;
            if (Math.random() > 0.5) {
                question = {
                    text: `${num1} + 🍌 = ${num1 + num2}`,
                    answer: num2,
                    bananas: num2
                };
            } else {
                question = {
                    text: `${num1 + num2} - 🍌 = ${num1}`,
                    answer: num2,
                    bananas: num2
                };
            }
            break;
            
        case 2: // Multiplication & Division
            const factor1 = Math.floor(Math.random() * 5) + 1;
            const factor2 = Math.floor(Math.random() * 5) + 1;
            if (Math.random() > 0.5) {
                question = {
                    text: `${factor1} × 🍌 = ${factor1 * factor2}`,
                    answer: factor2,
                    bananas: factor2
                };
            } else {
                question = {
                    text: `${factor1 * factor2} ÷ 🍌 = ${factor1}`,
                    answer: factor2,
                    bananas: factor2
                };
            }
            break;
            
        case 3: // Fractions & Decimals
            const numerator = Math.floor(Math.random() * 5) + 1;
            const denominator = Math.floor(Math.random() * 4) + 2;
            question = {
                text: `🍌/${denominator} = ${(numerator/denominator).toFixed(2)}`,
                answer: numerator,
                bananas: numerator
            };
            break;
            
        case 4: // Algebraic Expressions
            const x = Math.floor(Math.random() * 5) + 1;
            const coefficient = Math.floor(Math.random() * 3) + 1;
            const constant = Math.floor(Math.random() * 5) + 1;
            question = {
                text: `${coefficient}🍌 + ${constant} = ${coefficient * x + constant}`,
                answer: x,
                bananas: x
            };
            break;
            
        case 5: // Mixed Expressions
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 1;
            const c = Math.floor(Math.random() * 5) + 1;
            question = {
                text: `🍌 + ${a} × ${b} = ${a * b + c}`,
                answer: c,
                bananas: c
            };
            break;
            
        default:
            // Fallback for any other stage
            const fallbackNum1 = Math.floor(Math.random() * 10) + 1;
            const fallbackNum2 = Math.floor(Math.random() * 10) + 1;
            question = {
                text: `${fallbackNum1} + 🍌 = ${fallbackNum1 + fallbackNum2}`,
                answer: fallbackNum2,
                bananas: fallbackNum2
            };
    }
    
    gameState.currentQuestion = question;
    displayQuestion(question);
}

// Display the question
function displayQuestion(question) {
    // Check if question has an image
    if (question.image) {
        questionText.textContent = 'Count the bananas!';
        bananaContainer.innerHTML = `
            <img src="${question.image}" alt="Banana Math Problem">
            <p style="margin-top: 15px; font-size: 1.2rem; color: #ffff99;">
                How many bananas are needed to solve the problem?
            </p>
        `;
    } else {
        // For text questions
        questionText.textContent = question.text;
        
        // Add banana emojis to visualize the problem
        bananaContainer.innerHTML = '';
        const bananaCount = question.bananas || question.answer;
        
        // Create a grid layout for bananas if there are many
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.flexWrap = 'wrap';
        container.style.justifyContent = 'center';
        container.style.gap = '5px';
        container.style.maxWidth = '500px';
        
        for (let i = 0; i < bananaCount; i++) {
            const banana = document.createElement('span');
            banana.textContent = '🍌';
            banana.style.fontSize = '2.5rem';
            container.appendChild(banana);
        }
        
        bananaContainer.appendChild(container);
        
        // Add instruction text
        const instruction = document.createElement('p');
        instruction.textContent = `Count the bananas to solve: ${question.text}`;
        instruction.style.marginTop = '15px';
        instruction.style.fontSize = '1.2rem';
        instruction.style.color = '#ffff99';
        bananaContainer.appendChild(instruction);
    }
}

// Check the user's answer
function checkAnswer() {
    const userAnswer = parseInt(answerInput.value);
    
    if (isNaN(userAnswer)) {
        feedback.textContent = 'Please enter a valid number';
        feedback.className = 'feedback incorrect';
        return;
    }
    
    // Stop the timer
    clearInterval(gameState.timer);
    
    if (userAnswer === gameState.currentQuestion.answer) {
        // Correct answer
        gameState.score += 10;
        gameState.questionsAnswered++;
        scoreDisplay.textContent = gameState.score;
        
        feedback.textContent = 'Correct! 🎉 +10 points';
        feedback.className = 'feedback correct';
        
        // Check if stage is completed
        setTimeout(() => {
            if (gameState.questionsAnswered >= gameState.questionsToWin) {
                completeStage();
            } else {
                loadQuestion();
            }
        }, 1500);
    } else {
        // Incorrect answer
        feedback.textContent = `Incorrect. The answer was ${gameState.currentQuestion.answer}. Try again!`;
        feedback.className = 'feedback incorrect';
        
        // Lose a heart for wrong answer
        loseHeart();
        
        setTimeout(() => {
            if (gameState.hearts > 0) {
                loadQuestion();
            }
        }, 1500);
    }
}

// Complete current stage
function completeStage() {
    gameState.stageCompleted++;
    
    // Calculate rewards based on stage
    const movesEarned = gameState.currentStage * 3; // Higher stages give more moves
    const hintsEarned = Math.min(gameState.currentStage, 4); // Cap hints at 3 per stage
    
    // Apply rewards
    gameState.cardGameMoves += movesEarned;
    gameState.hints += hintsEarned;
    
    // Update displays
    movesEarnedDisplay.textContent = movesEarned;
    hintsEarnedDisplay.textContent = hintsEarned;
    updateMovesDisplay();
    updateHintsDisplay();
    
    stageResult.textContent = `Stage ${gameState.currentStage} completed! You earned ${gameState.questionsAnswered * 10} points in this stage.`;
    
    saveScoreToLeaderboard();
    showScreen(stageCompleteScreen);
}

// Move to next stage
function nextStage() {
    gameState.currentStage++;
    gameState.questionsAnswered = 0;
    stageDisplay.textContent = gameState.currentStage;
    
    // Check if all stages are completed (5 stages total)
    if (gameState.currentStage > 5) {
        playerWins();
    } else {
        loadQuestion();
        showScreen(mathGameScreen);
    }
}

// Reset the game
function resetGame() {
    gameState.score = 0;
    gameState.questionsAnswered = 0;
    gameState.hearts = 3;
    gameState.hints = 5;
    gameState.currentStage = 1;
    gameState.stageCompleted = 0;
    gameState.cardGameMoves = 15;
    gameState.cardGameScore = 0;
    
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    updateHintsDisplay();
    updateMovesDisplay();
    
    savePlayerData();
    showScreen(welcomeScreen);
}

// Show a specific screen
function showScreen(screen) {
    // Hide all screens
    const screens = [
        loginScreen,
        registerScreen,
        welcomeScreen, 
        cardGameScreen,
        mathGameScreen,
        stageCompleteScreen, 
        gameCompleteScreen, 
        gameOverScreen,
        leaderboardScreen
    ];
    screens.forEach(s => s.classList.remove('active'));
    
    // Show the requested screen
    screen.classList.add('active');
}

// Updated savePlayerData function
function savePlayerData() {
    // Save to cookies for guest users
    const data = {
        name: gameState.playerName,
        score: gameState.score,
        hearts: gameState.hearts,
        hints: gameState.hints,
        stage: gameState.currentStage,
        questionsAnswered: gameState.questionsAnswered,
        cardGameMoves: gameState.cardGameMoves,
        cardGameScore: gameState.cardGameScore
    };
    
    document.cookie = `mathMasterData=${JSON.stringify(data)}; max-age=2592000`; // 30 days
    
    // Save to database for logged-in users
    if (gameState.isLoggedIn && gameState.userId) {
        fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'save_game',
                user_id: gameState.userId,
                game_data: {
                    playerName: gameState.playerName,
                    score: gameState.score,
                    currentStage: gameState.currentStage,
                    hearts: gameState.hearts,
                    hints: gameState.hints,
                    cardGameMoves: gameState.cardGameMoves,
                    cardGameScore: gameState.cardGameScore
                }
            })
        })
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                console.error('Failed to save game to database');
            }
        })
        .catch(error => {
            console.error('Error saving game:', error);
        });
    }
}

// Load player data from cookies
function loadPlayerData() {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'mathMasterData') {
            try {
                const data = JSON.parse(value);
                gameState.playerName = data.name || 'Guest';
                gameState.score = data.score || 0;
                gameState.hearts = data.hearts || 3;
                gameState.hints = data.hints || 5;
                gameState.currentStage = data.stage || 1;
                gameState.questionsAnswered = data.questionsAnswered || 0;
                gameState.cardGameMoves = data.cardGameMoves || 15;
                gameState.cardGameScore = data.cardGameScore || 0;
                
                // Update name input if present
                if (nameInput && gameState.playerName !== 'Guest') {
                    nameInput.value = gameState.playerName;
                }
                
                updateHintsDisplay();
                updateMovesDisplay();
            } catch (e) {
                console.error('Error loading player data:', e);
            }
            break;
        }
    }
}

// Memory Card Game Functions
function initializeMemoryGame() {
    memoryGameState.cards = [];
    memoryGameState.flippedCards = [];
    memoryGameState.matchedPairs = 0;
    memoryGameState.canFlip = true;
    
    pairsFoundDisplay.textContent = '0/8';
    cardScoreDisplay.textContent = gameState.cardGameScore;
    
    // Create card pairs (8 pairs = 16 cards)
    const symbols = ['🍌', '🍎', '🍊', '🍓', '🍇', '🍉', '🍒', '🥭'];
    let cardValues = [];
    
    // Add two of each symbol
    symbols.forEach(symbol => {
        cardValues.push(symbol);
        cardValues.push(symbol);
    });
    
    // Shuffle the cards
    cardValues = shuffleArray(cardValues);
    
    // Create card elements
    memoryBoard.innerHTML = '';
    cardValues.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.value = symbol;
        
        card.innerHTML = `
            <div class="card-front">${symbol}</div>
            <div class="card-back">?</div>
        `;
        
        card.addEventListener('click', () => flipCard(card));
        memoryBoard.appendChild(card);
        memoryGameState.cards.push(card);
    });
}

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function flipCard(card) {
    if (!memoryGameState.canFlip || 
        card.classList.contains('flipped') || 
        card.classList.contains('matched') || 
        memoryGameState.flippedCards.length >= 2 ||
        gameState.cardGameMoves <= 0) {
        return;
    }
    
    // Use a move
    gameState.cardGameMoves--;
    updateMovesDisplay();
    
    card.classList.add('flipped');
    memoryGameState.flippedCards.push(card);
    
    if (memoryGameState.flippedCards.length === 2) {
        memoryGameState.canFlip = false;
        
        checkForMatch();
    }
    
    // Check if out of moves
    if (gameState.cardGameMoves <= 0) {
        setTimeout(() => {
            alert("Out of moves! Play the math game to earn more moves.");
        }, 500);
    }
}

function checkForMatch() {
    const [card1, card2] = memoryGameState.flippedCards;
    const value1 = card1.dataset.value;
    const value2 = card2.dataset.value;
    
    if (value1 === value2) {
        // Match found
        card1.classList.add('matched');
        card2.classList.add('matched');
        memoryGameState.matchedPairs++;
        pairsFoundDisplay.textContent = `${memoryGameState.matchedPairs}/8`;
        
        // Add points for match
        gameState.cardGameScore += 10;
        gameState.score += 10;
        cardScoreDisplay.textContent = gameState.cardGameScore;
        scoreDisplay.textContent = gameState.score;
        
        memoryGameState.flippedCards = [];
        memoryGameState.canFlip = true;
        
        // Check if game is complete
        if (memoryGameState.matchedPairs === memoryGameState.totalPairs) {
            setTimeout(memoryGameComplete, 500);
        }
    } else {
        // No match - flip back after delay
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            memoryGameState.flippedCards = [];
            memoryGameState.canFlip = true;
        }, 1000);
    }
}

function memoryGameComplete() {
    // Bonus points for completing the memory game
    gameState.cardGameScore += 50;
    gameState.score += 50;
    cardScoreDisplay.textContent = gameState.cardGameScore;
    scoreDisplay.textContent = gameState.score;
    
    alert(`Memory Game Complete!\nYou earned 50 bonus points!\nTotal card game score: ${gameState.cardGameScore}`);
    
    // Reset the memory game
    initializeMemoryGame();
}

// Updated loadLeaderboard function
function loadLeaderboard() {
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            action: 'get_leaderboard'
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            displayLeaderboard(data.leaderboard);
        } else {
            // Fallback to localStorage leaderboard
            const localLeaderboard = getLeaderboard();
            displayLeaderboard(localLeaderboard);
        }
    })
    .catch(error => {
        console.error('Error loading leaderboard:', error);
        // Fallback to localStorage leaderboard
        const localLeaderboard = getLeaderboard();
        displayLeaderboard(localLeaderboard);
    });
}

function displayLeaderboard(leaderboard) {
    leaderboardBody.innerHTML = '';
    
    if (leaderboard.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="5">No scores yet. Be the first to play!</td>`;
        leaderboardBody.appendChild(row);
        return;
    }
    
    leaderboard.forEach((entry, index) => {
        const row = document.createElement('tr');
        
        // Add special styling for top 3
        if (index === 0) {
            row.innerHTML = `
                <td>🥇 ${index + 1}</td>
                <td>${entry.username}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.played_at).toLocaleDateString()}</td>
            `;
        } else if (index === 1) {
            row.innerHTML = `
                <td>🥈 ${index + 1}</td>
                <td>${entry.username}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.played_at).toLocaleDateString()}</td>
            `;
        } else if (index === 2) {
            row.innerHTML = `
                <td>🥉 ${index + 1}</td>
                <td>${entry.username}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.played_at).toLocaleDateString()}</td>
            `;
        } else {
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${entry.username}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.played_at).toLocaleDateString()}</td>
            `;
        }
        
        leaderboardBody.appendChild(row);
    });
}

// Leaderboard functions
function showLeaderboard() {
    loadLeaderboard();
    showScreen(leaderboardScreen);
}

function backFromLeaderboard() {
    // Determine which screen to go back to based on game state
    if (gameState.hearts <= 0) {
        showScreen(gameOverScreen);
    } else if (gameState.currentStage > 5) {
        showScreen(gameCompleteScreen);
    } else if (gameState.questionsAnswered >= gameState.questionsToWin) {
        showScreen(stageCompleteScreen);
    } else {
        showScreen(welcomeScreen);
    }
}

function getLeaderboard() {
    // Get leaderboard from localStorage
    const leaderboardJSON = localStorage.getItem('mathMasterLeaderboard');
    
    if (leaderboardJSON) {
        try {
            const leaderboard = JSON.parse(leaderboardJSON);
            // Sort by score (descending)
            return leaderboard.sort((a, b) => b.score - a.score);
        } catch (e) {
            console.error('Error parsing leaderboard:', e);
            return [];
        }
    }
    
    return [];
}

function saveScoreToLeaderboard() {
    // Only save if player has a score and a name
    if (gameState.score <= 0 || !gameState.playerName) return;
    
    const leaderboard = getLeaderboard();
    
    // Create new score entry
    const newEntry = {
        name: gameState.playerName,
        score: gameState.score,
        stage: gameState.currentStage,
        date: new Date().toISOString()
    };
    
    // Check if this player already has an entry
    const existingEntryIndex = leaderboard.findIndex(entry => 
        entry.name === gameState.playerName && entry.score === gameState.score
    );
    
    // Only add if it's a new score or higher score
    if (existingEntryIndex === -1) {
        leaderboard.push(newEntry);
        
        // Sort by score (descending)
        leaderboard.sort((a, b) => b.score - a.score);
        
        // Keep only top 10 scores
        if (leaderboard.length > 10) {
            leaderboard.splice(10);
        }
        
        // Save back to localStorage
        localStorage.setItem('mathMasterLeaderboard', JSON.stringify(leaderboard));
        console.log('Score saved to leaderboard:', newEntry);
    }
}

// Add logout functionality
function addLogoutButton() {
    // Remove existing logout button if any
    const existingLogoutBtn = document.getElementById('logout-btn');
    if (existingLogoutBtn) {
        existingLogoutBtn.remove();
    }
    
    // Create new logout button
    const logoutBtn = document.createElement('button');
    logoutBtn.textContent = 'Logout';
    logoutBtn.id = 'logout-btn';
    logoutBtn.style.position = 'fixed';
    logoutBtn.style.top = '20px';
    logoutBtn.style.right = '20px';
    logoutBtn.style.maxWidth = '120px';
    logoutBtn.style.zIndex = '1000';
    
    logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('mathMasterUser');
            location.reload();
        }
    });
    
    document.querySelector('.container').appendChild(logoutBtn);
}

// Call this when user is logged in
function showLogoutButton() {
    if (gameState.isLoggedIn) {
        addLogoutButton();
    }
}

// ================ NEW TRIVIA CHALLENGE FEATURE START ================

// Trivia Challenge Elements
let triviaScreen = null;
let triviaQuestionElement = null;
let triviaAnswersContainer = null;
let triviaFeedbackElement = null;

// Initialize Trivia Challenge
function initTriviaChallenge() {
    // Create trivia screen if it doesn't exist
    if (!triviaScreen) {
        createTriviaScreen();
    }
    
    // Clear previous state
    triviaAnswersContainer.innerHTML = '';
    triviaFeedbackElement.textContent = '';
    triviaFeedbackElement.className = 'feedback';
    
    // Fetch question from Open Trivia DB
    fetchTriviaQuestion();
    
    // Show the trivia screen
    showScreen(triviaScreen);
}

// Create trivia screen dynamically
function createTriviaScreen() {
    triviaScreen = document.createElement('div');
    triviaScreen.id = 'trivia-challenge-screen';
    triviaScreen.className = 'screen';
    
    triviaScreen.innerHTML = `
        <h2>🎯 Trivia Challenge</h2>
        <p>Test your knowledge with random trivia questions!</p>
        
        <div class="trivia-question-container">
            <h3 id="trivia-question-text">Loading question...</h3>
            <div id="trivia-answers-container" class="trivia-answers"></div>
        </div>
        
        <div id="trivia-feedback" class="feedback"></div>
        
        <div class="button-row">
            <button id="new-trivia-question">🔁 New Question</button>
            <button id="back-from-trivia">← Back to Main Menu</button>
        </div>
    `;
    
    // Add to main container
    document.querySelector('main').appendChild(triviaScreen);
    
    // Get elements
    triviaQuestionElement = document.getElementById('trivia-question-text');
    triviaAnswersContainer = document.getElementById('trivia-answers-container');
    triviaFeedbackElement = document.getElementById('trivia-feedback');
    
    // Add event listeners
    document.getElementById('new-trivia-question').addEventListener('click', initTriviaChallenge);
    document.getElementById('back-from-trivia').addEventListener('click', () => showScreen(welcomeScreen));
}

// Fetch and display trivia question
function fetchTriviaQuestion() {
    // Show loading state
    triviaQuestionElement.textContent = 'Loading question...';
    triviaFeedbackElement.textContent = '';
    
    // Fetch from Open Trivia Database
    fetch('https://opentdb.com/api.php?amount=1&type=multiple')
        .then(response => response.json())
        .then(data => {
            if (data.response_code === 0 && data.results.length > 0) {
                const question = data.results[0];
                displayTriviaQuestion(question);
            } else {
                showTriviaError('Failed to load question. Please try again.');
            }
        })
        .catch(error => {
            console.error('Trivia API error:', error);
            showTriviaError('Network error. Please check your connection.');
        });
}

// Display trivia question
function displayTriviaQuestion(questionData) {
    // Decode HTML entities
    const decodedQuestion = decodeHtmlEntities(questionData.question);
    const correctAnswer = decodeHtmlEntities(questionData.correct_answer);
    const incorrectAnswers = questionData.incorrect_answers.map(answer => decodeHtmlEntities(answer));
    
    // Set question text
    triviaQuestionElement.textContent = decodedQuestion;
    
    // Create all answers array and shuffle
    const allAnswers = [correctAnswer, ...incorrectAnswers];
    const shuffledAnswers = shuffleArray(allAnswers);
    
    // Clear previous answers
    triviaAnswersContainer.innerHTML = '';
    
    // Create answer buttons
    shuffledAnswers.forEach((answer, index) => {
        const answerButton = document.createElement('button');
        answerButton.className = 'trivia-answer-btn';
        answerButton.textContent = `${index + 1}. ${answer}`;
        answerButton.dataset.answer = answer;
        
        // Check if this is the correct answer
        answerButton.dataset.isCorrect = (answer === correctAnswer).toString();
        
        answerButton.addEventListener('click', handleTriviaAnswer);
        triviaAnswersContainer.appendChild(answerButton);
    });
}

// Handle trivia answer selection
function handleTriviaAnswer(event) {
    const button = event.target;
    const isCorrect = button.dataset.isCorrect === 'true';
    const selectedAnswer = button.dataset.answer;
    
    // Disable all answer buttons
    document.querySelectorAll('.trivia-answer-btn').forEach(btn => {
        btn.disabled = true;
        if (btn.dataset.isCorrect === 'true') {
            btn.style.backgroundColor = '#2ecc71'; // Green for correct
            btn.style.color = 'white';
        } else if (btn === button) {
            btn.style.backgroundColor = '#e74c3c'; // Red for wrong selection
            btn.style.color = 'white';
        }
    });
    
    // Show feedback
    if (isCorrect) {
        triviaFeedbackElement.textContent = '✅ Correct! Well done!';
        triviaFeedbackElement.className = 'feedback correct';
        
        // Add small reward for correct answer
        gameState.score += 5;
        scoreDisplay.textContent = gameState.score;
        
        // Save progress
        savePlayerData();
    } else {
        triviaFeedbackElement.textContent = `❌ Wrong! The correct answer was: ${getCorrectAnswer()}`;
        triviaFeedbackElement.className = 'feedback incorrect';
    }
}

// Get correct answer from current buttons
function getCorrectAnswer() {
    const buttons = document.querySelectorAll('.trivia-answer-btn');
    for (let button of buttons) {
        if (button.dataset.isCorrect === 'true') {
            return button.dataset.answer;
        }
    }
    return '';
}

// Show error in trivia
function showTriviaError(message) {
    triviaQuestionElement.textContent = 'Error';
    triviaFeedbackElement.textContent = message;
    triviaFeedbackElement.className = 'feedback incorrect';
}

// Helper function to decode HTML entities
function decodeHtmlEntities(text) {
    const textArea = document.createElement('textarea');
    textArea.innerHTML = text;
    return textArea.value;
}

// ================ NEW TRIVIA CHALLENGE FEATURE END ================

// Add event listener for the new button
document.addEventListener('DOMContentLoaded', function() {
    // Add this after your existing initialization
    const playTriviaBtn = document.getElementById('play-trivia-challenge');
    if (playTriviaBtn) {
        playTriviaBtn.addEventListener('click', initTriviaChallenge);
    }
});

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', initGame);