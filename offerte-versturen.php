<?php
declare(strict_types=1);

$wantsJson = strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

function finish(int $status, string $message): void
{
    global $wantsJson;
    http_response_code($status);
    header('Cache-Control: no-store');
    if ($wantsJson) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(['ok' => $status === 200, 'message' => $message]);
    } else {
        header('Content-Type: text/html; charset=UTF-8');
        echo '<!doctype html><html lang="nl"><meta charset="utf-8"><title>Offerteaanvraag</title><p>'
            . htmlspecialchars($message, ENT_QUOTES, 'UTF-8')
            . '</p><p><a href="./contact">Terug naar contact</a></p></html>';
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    finish(405, 'Gebruik het formulier op de contactpagina.');
}

$success = 'Uw aanvraag is verzonden. Bedankt voor uw bericht.';
if (($_POST['website'] ?? '') !== '') {
    finish(200, $success);
}

$labels = [
    'naam' => ['Naam', 150],
    'email' => ['E-mailadres', 254],
    'telefoon' => ['Telefoonnummer', 60],
    'onderwerp' => ['Type aanvraag', 100],
    'locatie' => ['Locatie / postcode', 200],
    'termijn' => ['Gewenste termijn', 100],
    'bericht' => ['Omschrijving', 8000],
];
$fields = [];
foreach ($labels as $key => [$label, $maximum]) {
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || strlen($value) > $maximum || strpos($value, "\0") !== false) {
        finish(422, 'Controleer de ingevulde velden en probeer het opnieuw.');
    }
    $fields[$key] = trim($value);
}

$email = $fields['email'];
if ($fields['naam'] === '' || $fields['bericht'] === '' ||
    preg_match('/[\r\n]/', $email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    finish(422, 'Vul uw naam, een geldig e-mailadres en een omschrijving in.');
}

session_start();
if (time() - (int) ($_SESSION['last_contact_sent'] ?? 0) < 30) {
    finish(429, 'Wacht even voordat u een nieuwe aanvraag verstuurt.');
}

$address = 'info@asbest-professionals.nl';
$body = "Nieuwe offerteaanvraag via asbest-professionals.nl\n\n";
foreach ($labels as $key => [$label]) {
    $body .= $label . ": " . $fields[$key] . "\n";
}
$headers = "From: Asbest Professionals <{$address}>\r\n"
    . "Reply-To: {$email}\r\n"
    . "MIME-Version: 1.0\r\n"
    . "Content-Type: text/plain; charset=UTF-8";

if (!mail($address, 'Nieuwe offerteaanvraag website', $body, $headers)) {
    finish(503, 'De aanvraag kon niet worden verzonden. Probeer het opnieuw of bel 06 12051430.');
}
$_SESSION['last_contact_sent'] = time();
finish(200, $success);
