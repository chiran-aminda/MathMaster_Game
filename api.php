<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Get the POST data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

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
        exit;
    }
}

// If the Banana API fails, generate a fallback question
$fallbackQuestion = generateFallbackQuestion($stage, $difficulty);

echo json_encode([
    'success' => true,
    'question' => $fallbackQuestion
]);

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
            $text = "🍌/$denominator = " . ($numerator/$denominator);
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