<?php
/**
 * Brahmani Buildcon — enquiry handler (PHP 7.4+ / 8.x, Hostinger shared hosting).
 *
 * Receives the website enquiry form as JSON, validates it, applies spam checks
 * and sends it by email (PHP mail() or authenticated SMTP).
 *
 * Configuration (never commit real passwords):
 *   1. Preferred: copy config.sample.php to  /home/<user>/domains/<domain>/enquiry-config.php
 *      (one level ABOVE public_html, so it can never be downloaded)
 *   2. Or: copy it to  public_html/api/config.php  (blocked by api/.htaccess)
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// ---------- configuration ----------
$configPaths = [
    dirname(__DIR__, 2) . '/enquiry-config.php', // above public_html
    __DIR__ . '/config.php',
];
$config = null;
foreach ($configPaths as $p) {
    if (is_readable($p)) {
        $config = require $p;
        break;
    }
}
if (!is_array($config)) {
    error_log('[enquiry] No configuration file found.');
    respond(500, ['ok' => false, 'error' => 'The enquiry service is not configured yet.']);
}

$cfg = array_merge([
    'to' => [],
    'from_email' => '',
    'from_name' => 'Brahmani Buildcon Website',
    'delivery' => 'mail', // mail | smtp | log
    'smtp' => ['host' => '', 'port' => 465, 'secure' => 'ssl', 'username' => '', 'password' => ''],
    'allowed_origins' => [],
    'rate_limit' => ['max' => 5, 'window' => 3600],
    'min_fill_ms' => 2500,
    'log_file' => '',
], $config);

// ---------- request checks ----------
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    respond(204, []);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !empty($cfg['allowed_origins']) && !in_array(rtrim($origin, '/'), $cfg['allowed_origins'], true)) {
    respond(403, ['ok' => false, 'error' => 'This form can only be sent from the Brahmani Buildcon website.']);
}

$raw = file_get_contents('php://input') ?: '';
if (strlen($raw) > 20000) {
    respond(413, ['ok' => false, 'error' => 'The enquiry is too long.']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST; // also accept a normal form post
}

$str = static function ($key, int $max) use ($data): string {
    $v = isset($data[$key]) && is_scalar($data[$key]) ? (string) $data[$key] : '';
    $v = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '');
    return mb_substr($v, 0, $max);
};

// ---------- spam checks ----------
if ($str('company_website', 200) !== '') {
    // Honeypot filled: pretend success so bots learn nothing.
    respond(200, ['ok' => true]);
}
$elapsed = isset($data['elapsed_ms']) ? (int) $data['elapsed_ms'] : 0;
if ($elapsed > 0 && $elapsed < (int) $cfg['min_fill_ms']) {
    respond(400, ['ok' => false, 'error' => 'That was very quick. Please wait a moment and send again.']);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rlDir = rtrim(sys_get_temp_dir(), '/\\') . '/bb-enquiry-rl';
if (!is_dir($rlDir)) {
    @mkdir($rlDir, 0700, true);
}
$rlFile = $rlDir . '/' . sha1($ip . '|bb') . '.json';
$now = time();
$hits = [];
if (is_readable($rlFile)) {
    $hits = json_decode((string) file_get_contents($rlFile), true) ?: [];
}
$hits = array_values(array_filter($hits, static fn ($t) => is_int($t) && $t > $now - (int) $cfg['rate_limit']['window']));
if (count($hits) >= (int) $cfg['rate_limit']['max']) {
    respond(429, ['ok' => false, 'error' => 'Too many enquiries from this connection. Please call us instead.']);
}

// ---------- validation ----------
$name = $str('name', 120);
$phoneTyped = $str('phone_as_typed', 30) ?: $str('phone', 30);
$email = $str('email', 160);
$type = $str('project_type', 80);
$location = $str('location', 160);
$message = $str('message', 3000);
$source = $str('source', 200);

$errors = [];
if (mb_strlen($name) < 2) {
    $errors['name'] = 'Please enter your full name.';
}
$digits = preg_replace('/\D+/', '', $phoneTyped) ?? '';
if (strlen($digits) === 12 && strpos($digits, '91') === 0) {
    $digits = substr($digits, 2);
} elseif (strlen($digits) === 11 && $digits[0] === '0') {
    $digits = substr($digits, 1);
}
if (!preg_match('/^[1-9]\d{9}$/', $digits)) {
    $errors['phone'] = 'Please enter a valid 10-digit Indian phone number.';
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please check the email address.';
}
if ($type === '') {
    $errors['project_type'] = 'Please choose the type of project.';
}
// crude link-spam check
if (preg_match_all('~https?://~i', $message) > 3) {
    $errors['message'] = 'Please remove the links from your message.';
}
if ($errors) {
    respond(422, ['ok' => false, 'error' => reset($errors), 'errors' => $errors]);
}
$phone = '+91 ' . substr($digits, 0, 5) . ' ' . substr($digits, 5);

// ---------- compose ----------
$noHeaderBreaks = static fn (string $s): string => str_replace(["\r", "\n"], ' ', $s);
$subject = 'Website enquiry: ' . $noHeaderBreaks($type) . ' — ' . $noHeaderBreaks($name);
$lines = [
    'New enquiry from the Brahmani Buildcon website',
    str_repeat('-', 46),
    'Name:          ' . $name,
    'Phone:         ' . $phone,
    'Email:         ' . ($email ?: '—'),
    'Project type:  ' . $type,
    'Location:      ' . ($location ?: '—'),
    '',
    'Requirements:',
    $message !== '' ? $message : '—',
    '',
    str_repeat('-', 46),
    'Sent from page: ' . ($source ?: '—'),
    'Received:       ' . gmdate('Y-m-d H:i') . ' UTC',
    'IP address:     ' . $ip,
];
$body = implode("\r\n", $lines);

// ---------- deliver ----------
function smtp_send(array $smtp, string $from, string $fromName, array $to, string $replyTo, string $subject, string $body): bool
{
    $host = ($smtp['secure'] === 'ssl' ? 'ssl://' : '') . $smtp['host'];
    $fp = @stream_socket_client($host . ':' . (int) $smtp['port'], $errno, $errstr, 15);
    if (!$fp) {
        error_log("[enquiry] SMTP connect failed: $errstr ($errno)");
        return false;
    }
    stream_set_timeout($fp, 15);
    $read = static function () use ($fp): string {
        $out = '';
        while (($line = fgets($fp, 515)) !== false) {
            $out .= $line;
            if (isset($line[3]) && $line[3] === ' ') {
                break;
            }
        }
        return $out;
    };
    $cmd = static function (string $c, array $ok) use ($fp, $read): bool {
        fwrite($fp, $c . "\r\n");
        $r = $read();
        if (!in_array((int) substr($r, 0, 3), $ok, true)) {
            error_log('[enquiry] SMTP "' . (stripos($c, 'AUTH') === 0 || strlen($c) > 60 ? substr($c, 0, 10) . '…' : $c) . '" failed: ' . trim($r));
            return false;
        }
        return true;
    };
    $read(); // greeting
    $ehlo = 'EHLO ' . ($_SERVER['SERVER_NAME'] ?? 'localhost');
    if (!$cmd($ehlo, [250])) return false;
    if ($smtp['secure'] === 'tls') {
        if (!$cmd('STARTTLS', [220])) return false;
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) return false;
        if (!$cmd($ehlo, [250])) return false;
    }
    if (!$cmd('AUTH LOGIN', [334])) return false;
    if (!$cmd(base64_encode($smtp['username']), [334])) return false;
    if (!$cmd(base64_encode($smtp['password']), [235])) return false;
    if (!$cmd('MAIL FROM:<' . $from . '>', [250])) return false;
    foreach ($to as $rcpt) {
        if (!$cmd('RCPT TO:<' . $rcpt . '>', [250, 251])) return false;
    }
    if (!$cmd('DATA', [354])) return false;
    $headers = [
        'Date: ' . date('r'),
        'From: ' . mb_encode_mimeheader($fromName) . ' <' . $from . '>',
        'To: ' . implode(', ', $to),
        'Subject: ' . mb_encode_mimeheader($subject, 'UTF-8'),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . substr(strrchr($from, '@'), 1) . '>',
    ];
    if ($replyTo !== '') {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    $data = implode("\r\n", $headers) . "\r\n\r\n" . preg_replace('/^\./m', '..', $body) . "\r\n.";
    if (!$cmd($data, [250])) return false;
    $cmd('QUIT', [221]);
    fclose($fp);
    return true;
}

$to = array_filter((array) $cfg['to'], static fn ($e) => filter_var($e, FILTER_VALIDATE_EMAIL));
$from = (string) $cfg['from_email'];
if (!$to || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
    error_log('[enquiry] "to" or "from_email" missing in configuration.');
    respond(500, ['ok' => false, 'error' => 'The enquiry service is not configured yet.']);
}
$replyTo = $email !== '' ? $noHeaderBreaks($email) : '';

$sent = false;
switch ($cfg['delivery']) {
    case 'smtp':
        $sent = smtp_send($cfg['smtp'], $from, (string) $cfg['from_name'], $to, $replyTo, $subject, $body);
        break;
    case 'log':
        $sent = true; // testing mode: only written to log_file below
        break;
    default:
        $headers = [
            'From: ' . mb_encode_mimeheader((string) $cfg['from_name']) . ' <' . $from . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        ];
        if ($replyTo !== '') {
            $headers[] = 'Reply-To: ' . $replyTo;
        }
        $sent = mail(implode(', ', $to), mb_encode_mimeheader($subject, 'UTF-8'), $body, implode("\r\n", $headers), '-f' . $from);
}

// Optional backup copy of every enquiry (keep this file outside public_html).
if ($cfg['log_file'] !== '') {
    $entry = json_encode([
        'time' => gmdate('c'), 'sent' => $sent, 'name' => $name, 'phone' => $phone, 'email' => $email,
        'type' => $type, 'location' => $location, 'message' => $message, 'source' => $source,
    ], JSON_UNESCAPED_UNICODE) . PHP_EOL;
    @file_put_contents($cfg['log_file'], $entry, FILE_APPEND | LOCK_EX);
}

if (!$sent) {
    respond(502, ['ok' => false, 'error' => 'Our mail server did not accept the message.']);
}

$hits[] = $now;
@file_put_contents($rlFile, json_encode($hits), LOCK_EX);

respond(200, ['ok' => true]);
