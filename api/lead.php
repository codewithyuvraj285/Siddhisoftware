<?php
/* cPanel / Apache + PHP version of the lead proxy  ->  POST /api/lead  (.htaccess rewrites /api/lead to this file).
   Put the key in api/config.php (copy api/config.sample.php). Never commit or share config.php. */
header('Content-Type: application/json'); header('Cache-Control: no-store');
function out($c, $j) { http_response_code($c); echo json_encode($j); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['error' => 'POST only']);
$b = json_decode(file_get_contents('php://input'), true); if (!is_array($b)) $b = [];
function cl($v, $n) { $v = is_scalar($v) ? (string)$v : ''; $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $v); return mb_substr(trim($v), 0, $n); }
if (cl($b['website'] ?? '', 50) !== '') out(200, ['ok' => true]); // honeypot
$cfg = is_file(__DIR__ . '/config.php') ? (include __DIR__ . '/config.php') : [];
$key = getenv('TASKTRACKER_API_KEY') ?: ($cfg['key'] ?? '');
$url = getenv('TASKTRACKER_URL') ?: ($cfg['url'] ?? 'https://tasktracker.softwaresiddhi.com/api/integrations/siddhi/leads');
if ($key === '') { error_log('[lead] API key missing'); out(500, ['error' => 'Server is not configured']); }
$source = strtolower(cl($b['source'] ?? '', 30));
$types = ['contact form' => 'lead', 'chatbot' => 'lead', 'schedule demo' => 'demo'];
if (!isset($types[$source])) out(400, ['error' => 'Invalid request']);
$type = $types[$source];
$name = cl($b['name'] ?? '', 80); $phone = cl($b['phone'] ?? '', 20); $email = cl($b['email'] ?? '', 120);
if ($name === '' && $phone === '' && $email === '') out(400, ['error' => 'Please enter your name and phone']);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) out(400, ['error' => 'Please enter a valid email']);
$p = ['external_id' => ($type === 'demo' ? 'D-' : 'L-') . base_convert((string)(int)(microtime(true) * 1000), 10, 36) . '-' . bin2hex(random_bytes(3)), 'type' => $type, 'source' => $source, 'created_at' => gmdate('Y-m-d\TH:i:s.000\Z')];
if ($name !== '') $p['name'] = $name; if ($phone !== '') $p['phone'] = $phone; if ($email !== '') $p['email'] = $email;
$service = cl($b['service'] ?? '', 140); $message = cl($b['message'] ?? '', 2000);
if ($service !== '') $p['service'] = $service; if ($message !== '') $p['message'] = $message;
if ($source === 'contact form') { $bud = cl($b['budget'] ?? '', 60); if ($bud !== '') $p['budget'] = $bud; }
if ($type === 'demo') {
  $s = strtotime((string)($b['slot'] ?? '')); $now = time();
  if (!$s || $s < $now - 3600 || $s > $now + 400 * 86400) out(400, ['error' => 'Please pick a valid time']);
  $e = strtotime((string)($b['slot_end'] ?? ''));
  if (!$e || $e <= $s || $e - $s > 8 * 3600) $e = $s + 1800;
  $p['meeting_start'] = gmdate('Y-m-d\TH:i:s.000\Z', $s); $p['meeting_end'] = gmdate('Y-m-d\TH:i:s.000\Z', $e);
  $tz = cl($b['customer_timezone'] ?? '', 60); if ($tz !== '') $p['customer_timezone'] = $tz;
}
$code = 0;
for ($i = 0; $i < 2; $i++) { // retry once on network/5xx (same external_id, so no duplicate)
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_POSTFIELDS => json_encode($p),
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json', 'X-API-Key: ' . $key]]);
  $resp = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  if ($code === 200 || $code === 201) out(200, ['ok' => true]);
  error_log('[lead] tracker status ' . $code . ' ' . substr((string)$resp, 0, 300));
  if ($code === 400) out(400, ['error' => 'Please check your details']);
  if ($code === 429) out(429, ['error' => 'Too many requests']);
  if ($code > 0 && $code < 500) break;
}
out(502, ['error' => 'Could not send']);
