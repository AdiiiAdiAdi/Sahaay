<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $issueId = $input['issueId'] ?? 0;
    $status = $input['status'] ?? '';
    
    try {
        $stmt = $pdo->prepare("UPDATE issues SET status = ? WHERE id = ?");
        $stmt->execute([$status, $issueId]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Status updated successfully'
        ]);
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Database error: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
}
?>
