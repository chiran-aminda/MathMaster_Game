/* ================ TRIVIA CHALLENGE STYLES START ================ */

.trivia-question-container {
    background-color: rgba(255, 255, 255, 0.1);
    padding: 25px;
    border-radius: 15px;
    margin-bottom: 25px;
    width: 100%;
    max-width: 700px;
}

#trivia-question-text {
    font-size: 1.8rem;
    margin-bottom: 25px;
    color: #ffff99;
    line-height: 1.4;
}

.trivia-answers {
    display: flex;
    flex-direction: column;
    gap: 15px;
    width: 100%;
}

.trivia-answer-btn {
    padding: 15px 20px;
    font-size: 1.1rem;
    background-color: rgba(255, 255, 255, 0.9);
    color: #333;
    border: 2px solid #4ecdc4;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.3s ease;
    text-align: left;
}

.trivia-answer-btn:hover {
    background-color: #4ecdc4;
    color: white;
    transform: translateX(10px);
}

.trivia-answer-btn:disabled {
    cursor: not-allowed;
    opacity: 0.8;
}

.trivia-answer-btn.correct {
    background-color: #2ecc71;
    color: white;
    border-color: #27ae60;
}

.trivia-answer-btn.incorrect {
    background-color: #e74c3c;
    color: white;
    border-color: #c0392b;
}

/* ================ TRIVIA CHALLENGE STYLES END ================ */