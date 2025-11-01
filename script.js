// Game state
const gameState = {
    playerName: 'Guest',
    score: 0,
    currentQuestion: null,
    hearts: 3,
    timeLeft: 30,
    timer: null,
    questionsAnswered: 0,
    currentStage: 1,
    questionsToWin: 5, // Questions per stage
    stageCompleted: 0
};

// DOM elements
const welcomeScreen = document.getElementById('welcome-screen');
const gameScreen = document.getElementById('game-screen');
const stageCompleteScreen = document.getElementById('stage-complete-screen');
const gameCompleteScreen = document.getElementById('game-complete-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const leaderboardScreen = document.getElementById('leaderboard-screen');
const playerNameDisplay = document.getElementById('player-name');
const scoreDisplay = document.getElementById('score');
const stageDisplay = document.getElementById('stage');
const heartsDisplay = document.getElementById('hearts');
const timerDisplay = document.getElementById('timer');
const nameInput = document.getElementById('name-input');
const startGameBtn = document.getElementById('start-game');
const questionText = document.getElementById('question-text');
const bananaContainer = document.getElementById('banana-container');
const answerInput = document.getElementById('answer-input');
const checkAnswerBtn = document.getElementById('check-answer');
const exitGameBtn = document.getElementById('exit-game');
const feedback = document.getElementById('feedback');
const nextStageBtn = document.getElementById('next-stage');
const playAgainBtn = document.getElementById('play-again');
const restartGameBtn = document.getElementById('restart-game');
const finalScore = document.getElementById('final-score');
const gameOverScore = document.getElementById('game-over-score');
const stageResult = document.getElementById('stage-result');
const leaderboardBody = document.getElementById('leaderboard-body');
const viewLeaderboardBtn = document.getElementById('view-leaderboard');
const viewLeaderboardStageBtn = document.getElementById('view-leaderboard-stage');
const viewLeaderboardCompleteBtn = document.getElementById('view-leaderboard-complete');
const viewLeaderboardGameoverBtn = document.getElementById('view-leaderboard-gameover');
const backFromLeaderboardBtn = document.getElementById('back-from-leaderboard');

// Initialize game
function initGame() {
    loadPlayerData();
    setupEventListeners();
    
    // Always show welcome screen first
    showScreen(welcomeScreen);
}

// Set up event listeners
function setupEventListeners() {
    startGameBtn.addEventListener('click', startGame);
    checkAnswerBtn.addEventListener('click', checkAnswer);
    nextStageBtn.addEventListener('click', nextStage);
    playAgainBtn.addEventListener('click', resetGame);
    restartGameBtn.addEventListener('click', resetGame);
    exitGameBtn.addEventListener('click', exitGame);
    
    // Leaderboard buttons
    viewLeaderboardBtn.addEventListener('click', showLeaderboard);
    viewLeaderboardStageBtn.addEventListener('click', showLeaderboard);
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

// Start the game
function startGame() {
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
    
    loadQuestion();
    showScreen(gameScreen);
}

// Update hearts display
function updateHeartsDisplay() {
    let heartsHTML = '';
    for (let i = 0; i < gameState.hearts; i++) {
        heartsHTML += '❤️';
    }
    heartsDisplay.innerHTML = heartsHTML;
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
    saveScoreToLeaderboard(); // Save score when game over
    showScreen(gameOverScreen);
}

// Player wins
function playerWins() {
    clearInterval(gameState.timer);
    finalScore.textContent = `Your final score: ${gameState.score}`;
    saveScoreToLeaderboard(); // Save score when player wins
    showScreen(gameCompleteScreen);
}

// Exit game - FIXED: Now saves score when exiting
function exitGame() {
    if (confirm('Are you sure you want to exit the game? Your progress will be saved.')) {
        clearInterval(gameState.timer);
        
        // Save current score to leaderboard when exiting
        saveScoreToLeaderboard();
        
        savePlayerData();
        showScreen(welcomeScreen);
    }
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
    stageResult.textContent = `Stage ${gameState.currentStage} completed! You earned ${gameState.questionsAnswered * 10} points in this stage.`;
    
    // Save score when completing a stage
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
        showScreen(gameScreen);
    }
}

// Reset the game
function resetGame() {
    gameState.score = 0;
    gameState.questionsAnswered = 0;
    gameState.hearts = 3;
    gameState.currentStage = 1;
    gameState.stageCompleted = 0;
    
    scoreDisplay.textContent = gameState.score;
    stageDisplay.textContent = gameState.currentStage;
    updateHeartsDisplay();
    
    savePlayerData();
    showScreen(welcomeScreen);
}

// Show a specific screen
function showScreen(screen) {
    // Hide all screens
    const screens = [
        welcomeScreen, 
        gameScreen, 
        stageCompleteScreen, 
        gameCompleteScreen, 
        gameOverScreen,
        leaderboardScreen
    ];
    screens.forEach(s => s.classList.remove('active'));
    
    // Show the requested screen
    screen.classList.add('active');
}

// Save player data to cookies
function savePlayerData() {
    const data = {
        name: gameState.playerName,
        score: gameState.score,
        hearts: gameState.hearts,
        stage: gameState.currentStage,
        questionsAnswered: gameState.questionsAnswered
    };
    
    document.cookie = `mathMasterData=${JSON.stringify(data)}; max-age=2592000`; // 30 days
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
                gameState.currentStage = data.stage || 1;
                gameState.questionsAnswered = data.questionsAnswered || 0;
                
                // Update name input if present
                if (nameInput && gameState.playerName !== 'Guest') {
                    nameInput.value = gameState.playerName;
                }
            } catch (e) {
                console.error('Error loading player data:', e);
            }
            break;
        }
    }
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

function loadLeaderboard() {
    // Get leaderboard from localStorage
    const leaderboard = getLeaderboard();
    
    // Clear current leaderboard
    leaderboardBody.innerHTML = '';
    
    // Add entries to leaderboard
    leaderboard.forEach((entry, index) => {
        const row = document.createElement('tr');
        
        // Add special styling for top 3
        if (index === 0) {
            row.innerHTML = `
                <td>🥇 ${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        } else if (index === 1) {
            row.innerHTML = `
                <td>🥈 ${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        } else if (index === 2) {
            row.innerHTML = `
                <td>🥉 ${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        } else {
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${entry.name}</td>
                <td>${entry.score}</td>
                <td>${entry.stage}</td>
                <td>${new Date(entry.date).toLocaleDateString()}</td>
            `;
        }
        
        leaderboardBody.appendChild(row);
    });
    
    // If no entries, show message
    if (leaderboard.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="5">No scores yet. Be the first to play!</td>`;
        leaderboardBody.appendChild(row);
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

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', initGame);