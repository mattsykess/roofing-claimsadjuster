<?php
defined('ABSPATH') || exit;

add_action('wp_ajax_ica_audit', 'ica_submit_audit');
add_action('wp_ajax_nopriv_ica_audit', 'ica_submit_audit');

function ica_submit_audit() {
    // Public endpoint. Require a same-origin browser request without a cached nonce.
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' ||
        ($_SERVER['HTTP_X_CLAIMS_FORM'] ?? '') !== 'audit' ||
        ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin' ||
        !str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        wp_send_json_error(null, 403);
    }

    $raw = file_get_contents('php://input', false, null, 0, 16385);
    $data = json_decode($raw, true, 4);
    if (strlen($raw) > 16384 || !is_array($data) || ($data['_gotcha'] ?? null) !== '') {
        wp_send_json_error(null, 400);
    }
    foreach (['name'=>100, 'phone'=>20, 'email'=>254, 'details'=>2000] as $key=>$limit) {
        $value = $data[$key] ?? null;
        if (!is_string($value) || mb_strlen($value, 'UTF-8') > $limit ||
            ($key !== 'details' && preg_match('/\p{Cc}/u', $value))) {
            wp_send_json_error(null, 400);
        }
    }
    $name = sanitize_text_field($data['name']);
    $phone = trim($data['phone']);
    $email = trim($data['email']);
    $details = sanitize_textarea_field($data['details']);
    if (!preg_match('/\p{L}/u', $name) || preg_match('/\p{N}/u', $name) ||
        !preg_match('/^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/D', $phone) ||
        !is_email($email) || sanitize_email($email) !== $email) {
        wp_send_json_error(null, 400);
    }

    $settings = get_option('ica_settings', []);
    $to = !empty($settings['recipient']) ? $settings['recipient'] : get_option('admin_email');
    if (!is_email($to)) wp_send_json_error(null, 503);

    // Only retain short-lived counts, never the form fields or raw IP.
    $ip_key = 'ica_ip_' . wp_hash($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    foreach ([$ip_key=>5, 'ica_mail_total'=>60] as $key=>$limit) {
        $counter = get_transient($key);
        if (!$counter || $counter['until'] <= time()) {
            $counter = ['count'=>0, 'until'=>time() + 10 * MINUTE_IN_SECONDS];
        }
        if ($counter['count'] >= $limit) wp_send_json_error(null, 429);
        $counter['count']++;
        set_transient($key, $counter, max(1, $counter['until'] - time()));
    }

    $message = "Name: $name\nPhone: $phone\nEmail: $email\n\nAdditional information:\n$details";
    if (!wp_mail($to, 'New claim audit request', $message, ["Reply-To: $email"])) {
        wp_send_json_error(null, 502);
    }
    wp_send_json_success();
}
