<?php
/**
 * Enquiry handler settings — SAMPLE. Copy this file and fill in real values.
 *
 * Best location (cannot be downloaded):
 *   /home/<hostinger-user>/domains/brahmanibuildcon.com/enquiry-config.php
 *   (the folder that CONTAINS public_html)
 * Alternative: public_html/api/config.php  (blocked from download by api/.htaccess)
 */
return [
    // Who receives enquiries
    'to' => ['construct@brahmanibuildcon.com'],

    // Must be a mailbox on YOUR domain, created in Hostinger → Emails
    'from_email' => 'website@brahmanibuildcon.com',
    'from_name' => 'Brahmani Buildcon Website',

    // 'smtp' (recommended, best delivery), 'mail' (PHP mail()), or 'log' (testing only)
    'delivery' => 'smtp',

    // Hostinger email SMTP: smtp.hostinger.com, port 465 + ssl  (or 587 + tls)
    'smtp' => [
        'host' => 'smtp.hostinger.com',
        'port' => 465,
        'secure' => 'ssl',
        'username' => 'website@brahmanibuildcon.com',
        'password' => 'CHANGE-ME',
    ],

    // Only accept posts from these origins (no trailing slash). Add the temporary domain while testing.
    'allowed_origins' => [
        'https://brahmanibuildcon.com',
        'https://www.brahmanibuildcon.com',
    ],

    // Max enquiries per IP address per window (seconds)
    'rate_limit' => ['max' => 5, 'window' => 3600],

    // Reject forms filled faster than this (bots)
    'min_fill_ms' => 2500,

    // Optional backup copy of every enquiry, one JSON line each. Keep OUTSIDE public_html.
    // e.g. '/home/<hostinger-user>/domains/brahmanibuildcon.com/enquiries.log'
    'log_file' => '',
];
