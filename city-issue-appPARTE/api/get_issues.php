<?php
require_once 'config.php';

try {
    $stmt = $pdo->prepare("
        SELECT i.*, u.name as userName 
        FROM issues i 
        LEFT JOIN users u ON i.user_id = u.id 
        ORDER BY i.created_at DESC
    ");
    $stmt->execute();
    $issues = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'success' => true,
        'issues' => $issues
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
