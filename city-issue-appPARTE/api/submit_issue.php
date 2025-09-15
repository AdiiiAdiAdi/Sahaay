<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = $_POST['title'] ?? '';
    $description = $_POST['description'] ?? '';
    $category = $_POST['category'] ?? '';
    $location = $_POST['location'] ?? '';
    $userId = $_POST['userId'] ?? 0;
    
    $imagePath = null;
    $imageId = null;
    
    error_log("[DEBUG] Files received: " . print_r($_FILES, true));
    
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '/var/www/html/uploads/';
        
        // Create uploads directory if it doesn't exist
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0755, true);
            error_log("[DEBUG] Created uploads directory");
        }
        
        $fileExtension = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
        
        if (in_array($fileExtension, $allowedExtensions)) {
            $fileName = uniqid() . '_' . time() . '.' . $fileExtension;
            $uploadPath = $uploadDir . $fileName;
            
            if (move_uploaded_file($_FILES['image']['tmp_name'], $uploadPath)) {
                error_log("[DEBUG] File uploaded successfully to: " . $uploadPath);
                
                // Insert into images table
                try {
                    $imageStmt = $pdo->prepare("INSERT INTO images (filename, path) VALUES (?, ?)");
                    $imageStmt->execute([$fileName, 'uploads/' . $fileName]);
                    $imageId = $pdo->lastInsertId();
                    $imagePath = 'uploads/' . $fileName;
                    error_log("[DEBUG] Image inserted into database with ID: " . $imageId);
                } catch (Exception $e) {
                    error_log("[ERROR] Failed to insert image: " . $e->getMessage());
                }
            } else {
                error_log("[ERROR] Failed to move uploaded file");
            }
        } else {
            error_log("[ERROR] Invalid file extension: " . $fileExtension);
        }
    } else {
        error_log("[DEBUG] No image uploaded or upload error: " . ($_FILES['image']['error'] ?? 'No file'));
    }
    
    try {
        $stmt = $pdo->prepare("INSERT INTO issues (title, description, category, location, user_id, image_url, status, upvotes, created_at) VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, NOW())");
        $stmt->execute([$title, $description, $category, $location, $userId, $imagePath]);
        
        error_log("[DEBUG] Issue inserted successfully with image path: " . ($imagePath ?? 'NULL'));
        
        echo json_encode([
            'success' => true,
            'message' => 'Issue submitted successfully',
            'issueId' => $pdo->lastInsertId(),
            'imagePath' => $imagePath,
            'imageId' => $imageId
        ]);
    } catch (Exception $e) {
        error_log("[ERROR] Database error: " . $e->getMessage());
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
