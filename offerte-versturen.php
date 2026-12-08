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

$success = 'Uw aanvraag is verzonden. We nemen zo spoedig mogelijk contact met u op.';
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
    'inventarisatierapport' => ['Asbestinventarisatierapport aanwezig', 30],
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
$rows = '';
$rowTemplate = <<<'HTML'
<tr><th scope="row" align="left" valign="top" width="38%" style="padding:9px 10px 9px 0;border-bottom:1px solid #e1ebe3;color:#43594d;font-weight:normal">{{LABEL}}</th><td valign="top" style="padding:9px 0;border-bottom:1px solid #e1ebe3;color:#172e24;font-weight:bold;overflow-wrap:anywhere">{{VALUE}}</td></tr>
HTML;
foreach ($labels as $key => [$label]) {
    if ($key === 'bericht') {
        continue;
    }
    $rows .= strtr($rowTemplate, [
        '{{LABEL}}' => htmlspecialchars($label, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
        '{{VALUE}}' => htmlspecialchars($fields[$key] !== '' ? $fields[$key] : '—', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'),
    ]);
}

$template = <<<'HTML'
<!doctype html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nieuwe offerteaanvraag</title></head>
<body style="margin:0;padding:0;background:#eef3ef;color:#172e24;font-family:Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3ef"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #d5e0d8;border-radius:16px;overflow:hidden">
<tr><td style="padding:27px 30px;background:#123e30;color:#ffffff;border-bottom:4px solid #a9cb91">
<p style="margin:0 0 15px;color:#d4e7ca;font-size:12px;font-weight:bold;letter-spacing:1.6px">ASBEST PROFESSIONALS B.V.</p>
<h1 style="margin:0;color:#ffffff;font-size:28px;line-height:1.2">Nieuwe offerteaanvraag</h1>
<p style="margin:10px 0 0;color:#e3eee6;font-size:14px">Ontvangen via asbest-professionals.nl</p>
</td></tr>
<tr><td style="padding:25px 30px 28px">
<h2 style="margin:0 0 10px;font-size:18px">Contact- en projectgegevens</h2>
<table cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:14px;line-height:1.45">{{ROWS}}</table>
<h2 style="margin:22px 0 10px;font-size:18px">Omschrijving van de aanvraag</h2>
<p style="margin:0;padding:16px;background:#f0f5ef;border-left:4px solid #527d58;color:#172e24;font-size:14px;line-height:1.6;overflow-wrap:anywhere">{{MESSAGE}}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px"><tr><td bgcolor="#123e30" style="background:#123e30;border-radius:8px"><a href="{{REPLY_URL}}" style="display:inline-block;padding:13px 17px;border-radius:8px;color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none">Reageer op aanvraag</a></td></tr></table>
</td></tr></table>
</td></tr></table></body></html>
HTML;
$html = strtr($template, [
    '{{ROWS}}' => $rows,
    '{{REPLY_URL}}' => htmlspecialchars('mailto:' . str_replace('%40', '@', rawurlencode($email))
        . '?subject=' . rawurlencode('Re: Uw offerteaanvraag bij Asbest Professionals'), ENT_QUOTES, 'UTF-8'),
    '{{MESSAGE}}' => nl2br(htmlspecialchars($fields['bericht'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')),
]);
$boundary = 'offerte_' . bin2hex(random_bytes(16));
$headers = "From: Asbest Professionals <{$address}>\r\n"
    . "Reply-To: {$email}\r\n"
    . "MIME-Version: 1.0\r\n"
    . "Content-Type: multipart/alternative; boundary=\"{$boundary}\"";
$message = "--{$boundary}\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
    . chunk_split(base64_encode($body))
    . "--{$boundary}\r\n"
    . "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
    . chunk_split(base64_encode($html))
    . "--{$boundary}--\r\n";

if (!mail($address, 'Nieuwe offerteaanvraag website', $message, $headers)) {
    finish(503, 'De aanvraag kon niet worden verzonden. Probeer het opnieuw of bel 06 12051430.');
}
$_SESSION['last_contact_sent'] = time();
finish(200, $success);
