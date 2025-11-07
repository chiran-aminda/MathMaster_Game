<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'math_master');

// Create database connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    if ($conn->connect_error) {
        die(json_encode(['success' => false, 'message' => 'Database connection failed']));
    }
    
    return $conn;
}

// Get the POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

$action = isset($data['action']) ? $data['action'] : 'get_question';

switch($action) {
    case 'register':
        handleRegister($data);
        break;
    case 'login':
        handleLogin($data);
        break;
    case 'save_game':
        handleSaveGame($data);
        break;
    case 'get_leaderboard':
        handleGetLeaderboard();
        break;
    case 'get_question':
    default:
        handleGetQuestion($data);
        break;
}

function handleRegister($data) {
    $username = trim($data['username']);
    $email = trim($data['email']);
    $password = $data['password'];
    $confirm_password = $data['confirm_password'];
    
    // Validation
    if (empty($username) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    if ($password !== $confirm_password) {
        echo json_encode(['success' => false, 'message' => 'Passwords do not match']);
        return;
    }
    
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters']);
        return;
    }
    
    $conn = getDBConnection();
    
    // Check if username or email already exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $stmt->bind_param("ss", $username, $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Username or email already exists']);
        $stmt->close();
        $conn->close();
        return;
    }
    
    // Hash password and create user
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);
    
    $stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $username, $email, $hashed_password);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Account created successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed']);
    }
    
    $stmt->close();
    $conn->close();
}

function handleLogin($data) {
    $username = trim($data['username']);
    $password = $data['password'];
    
    if (empty($username) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Username and password are required']);
        return;
    }
    
    $conn = getDBConnection();
    
    // Find user by username or email
    $stmt = $conn->prepare("SELECT id, username, email, password, score, current_stage, hearts, hints, card_game_moves, card_game_score FROM users WHERE username = ? OR email = ?");
    $stmt->bind_param("ss", $username, $username);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid username or password']);
        $stmt->close();
        $conn->close();
        return;
    }
    
    $user = $result->fetch_assoc();
    
    if (password_verify($password, $user['password'])) {
        // Remove password from response
        unset($user['password']);
        echo json_encode(['success' => true, 'message' => 'Login successful', 'user' => $user]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid username or password']);
    }
    
    $stmt->close();
    $conn->close();
}

function handleSaveGame($data) {
    $user_id = $data['user_id'];
    $game_data = $data['game_data'];
    
    $conn = getDBConnection();
    
    $stmt = $conn->prepare("UPDATE users SET score = ?, current_stage = ?, hearts = ?, hints = ?, card_game_moves = ?, card_game_score = ? WHERE id = ?");
    $stmt->bind_param("iiiiiii", 
        $game_data['score'],
        $game_data['currentStage'],
        $game_data['hearts'],
        $game_data['hints'],
        $game_data['cardGameMoves'],
        $game_data['cardGameScore'],
        $user_id
    );
    
    if ($stmt->execute()) {
        // Also save to leaderboard if score is high enough
        if ($game_data['score'] > 0) {
            $username = $game_data['playerName'];
            $stage = $game_data['currentStage'];
            
            $stmt2 = $conn->prepare("INSERT INTO leaderboard (user_id, username, score, stage) VALUES (?, ?, ?, ?)");
            $stmt2->bind_param("isii", $user_id, $username, $game_data['score'], $stage);
            $stmt2->execute();
            $stmt2->close();
        }
        
        echo json_encode(['success' => true, 'message' => 'Game saved successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save game']);
    }
    
    $stmt->close();
    $conn->close();
}

function handleGetLeaderboard() {
    $conn = getDBConnection();
    
    $sql = "SELECT username, score, stage, played_at FROM leaderboard ORDER BY score DESC LIMIT 10";
    $result = $conn->query($sql);
    
    $leaderboard = [];
    while ($row = $result->fetch_assoc()) {
        $leaderboard[] = $row;
    }
    
    echo json_encode(['success' => true, 'leaderboard' => $leaderboard]);
    $conn->close();
}   

function handleGetQuestion($data) {
    $stage = isset($data['stage']) ? intval($data['stage']) : 1;
    $difficulty = isset($data['difficulty']) ? $data['difficulty'] : 'easy';

    // Try to fetch from the Banana API
    $bananaApiUrl = "https://marcconrad.com/uob/banana/api.php";

    // Initialize cURL
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $bananaApiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);

    // Execute the request
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    // If we got a successful response from the Banana API
    if ($httpCode === 200 && $response) {
        $apiData = json_decode($response, true);
        
        if ($apiData && isset($apiData['question']) && isset($apiData['solution'])) {
            // Format the question for our game
            $question = formatQuestion($apiData, $stage, $difficulty);
            
            echo json_encode([
                'success' => true,
                'question' => $question
            ]);
            return;
        }
    }

    // If the Banana API fails, generate a fallback question
    $fallbackQuestion = generateFallbackQuestion($stage, $difficulty);

    echo json_encode([
        'success' => true,
        'question' => $fallbackQuestion
    ]);
}

// Function to format the question from the Banana API
function formatQuestion($apiData, $stage, $difficulty) {
    $question = $apiData['question'];
    $solution = $apiData['solution'];
    
    // Check if the question is an image URL
    if (filter_var($question, FILTER_VALIDATE_URL)) {
        return [
            'image' => $question,
            'answer' => $solution,
            'bananas' => $solution
        ];
    } else {
        // For text questions, count bananas (approximate)
        $bananaCount = substr_count($question, 'banana');
        
        // Replace 'banana' with emoji
        $text = str_replace('banana', '🍌', $question);
        
        return [
            'text' => $text,
            'answer' => $solution,
            'bananas' => $solution
        ];
    }
}

// Function to generate a fallback question
function generateFallbackQuestion($stage, $difficulty) {
    switch($stage) {
        case 1: // Basic Addition & Subtraction
            $num1 = rand(1, 10);
            $num2 = rand(1, 10);
            if (rand(0, 1)) {
                $text = "$num1 + 🍌 = " . ($num1 + $num2);
                $answer = $num2;
            } else {
                $text = ($num1 + $num2) . " - 🍌 = $num1";
                $answer = $num2;
            }
            break;
            
        case 2: // Multiplication & Division
            $factor1 = rand(1, 5);
            $factor2 = rand(1, 5);
            if (rand(0, 1)) {
                $text = "$factor1 × 🍌 = " . ($factor1 * $factor2);
                $answer = $factor2;
            } else {
                $text = ($factor1 * $factor2) . " ÷ 🍌 = $factor1";
                $answer = $factor2;
            }
            break;
            
        case 3: // Fractions & Decimals
            $numerator = rand(1, 5);
            $denominator = rand(2, 5);
            $text = "🍌/$denominator = " . number_format($numerator/$denominator, 2);
            $answer = $numerator;
            break;
            
        case 4: // Algebraic Expressions
            $x = rand(1, 5);
            $coefficient = rand(1, 3);
            $constant = rand(1, 5);
            $text = $coefficient . "🍌 + $constant = " . ($coefficient * $x + $constant);
            $answer = $x;
            break;
            
        case 5: // Mixed Expressions
            $a = rand(1, 5);
            $b = rand(1, 5);
            $c = rand(1, 5);
            $text = "🍌 + $a × $b = " . ($a * $b + $c);
            $answer = $c;
            break;
            
        default:
            $num1 = rand(1, 10);
            $num2 = rand(1, 10);
            $text = "$num1 + 🍌 = " . ($num1 + $num2);
            $answer = $num2;
            break;
    }
    
    return [
        'text' => $text,
        'answer' => $answer,
        'bananas' => $answer
    ];
}
?>