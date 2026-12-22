<?php
defined('ABSPATH') || exit;
require_once __DIR__ . '/audit.php';

function ica_routes() {
    static $routes;
    return $routes ??= json_decode(file_get_contents(__DIR__ . '/routes.json'), true);
}

function ica_fields() {
    return [
        'phone' => 'US phone number',
        'address' => 'Office address',
        'hours' => 'Office hours',
        'privacy' => 'Privacy URL (defaults to WordPress privacy page)',
        'recipient' => 'Claim audit recipient email',
        'booking' => 'Booking URL',
        'image' => 'Social preview image URL',
    ];
}

add_action('admin_menu', function () {
    add_theme_page('Claims setup', 'Claims setup', 'manage_options', 'ica-setup', 'ica_setup');
});

function ica_create_pages() {
    $ids = get_option('ica_pages', []);
    foreach (ica_routes() as $slug => $route) {
        $existing = get_page_by_path($slug);
        if ($existing && $existing->ID !== ($ids[$slug] ?? 0)) {
            return "Page conflict at /$slug/. Resolve the slug before continuing.";
        }
        if (isset($ids[$slug]) && (!$existing || !in_array($existing->post_status, ['draft', 'publish'], true))) {
            return "Check the original $slug page and its status before continuing.";
        }
    }
    foreach (ica_routes() as $slug => $route) {
        if (isset($ids[$slug])) continue;
        $id = wp_insert_post([
            'post_type' => 'page', 'post_status' => 'draft', 'post_name' => $slug,
            'post_title' => ucwords(str_replace('-', ' ', $slug)),
        ], true);
        if (is_wp_error($id)) return $id->get_error_message();
        $ids[$slug] = $id;
        update_option('ica_pages', $ids);
    }
    return 'Missing pages created as drafts. Existing pages and homepage settings are unchanged.';
}

function ica_setup() {
    if (!current_user_can('manage_options')) return;
    $settings = get_option('ica_settings', []);
    if (isset($_POST['ica_action'])) {
        check_admin_referer('ica_setup');
        if ($_POST['ica_action'] === 'pages' && current_user_can('edit_pages')) {
            $message = ica_create_pages();
        } else {
            $next = [];
            foreach (ica_fields() as $key => $label) {
                $value = sanitize_text_field(wp_unslash($_POST[$key] ?? ''));
                if (in_array($key, ['privacy','booking','image'], true)) {
                    $value = esc_url_raw($value, ['https']);
                }
                $next[$key] = $value;
            }
            if (($next['recipient'] !== '' && !is_email($next['recipient'])) ||
                ($next['phone'] && !preg_match('/^1?\d{10}$/D', preg_replace('/\D/', '', $next['phone'])))) {
                $message = 'Check the recipient email and US phone number. Changes were not saved.';
            } else {
                update_option('ica_settings', $next);
                $settings = $next;
                $message = 'Settings saved.';
            }
        }
        echo '<p>' . esc_html($message) . '</p>';
    }
    ?>
    <div class="wrap"><h1>Claims setup</h1>
    <p><a href="<?php echo esc_url(admin_url('customize.php?autofocus[section]=ica_background')); ?>">Customize the site background</a></p>
    <form method="post">
    <?php wp_nonce_field('ica_setup'); ?>
    <p>Create missing claims pages as drafts. Existing pages and homepage settings stay unchanged. Preview drafts under Pages.</p>
    <button class="button" name="ica_action" value="pages">Create draft pages</button>
    </form>
    <form method="post">
    <?php wp_nonce_field('ica_setup'); ?>
    <p>Audit requests use WordPress mail. Leave the recipient blank to use the administration email (<?php echo esc_html(get_option('admin_email')); ?>). Verify inbox delivery with a test request.</p>
    <?php if (empty($settings['privacy']) && !get_privacy_policy_url()) : ?>
        <p>Publish your privacy policy and select it in Settings &gt; Privacy to add the policy link to the form.</p>
    <?php endif; ?>
    <?php foreach (ica_fields() as $key => $label) : ?>
        <p><label><?php echo esc_html($label); ?><br>
        <input class="regular-text" name="<?php echo esc_attr($key); ?>" value="<?php echo esc_attr($settings[$key] ?? ''); ?>"></label></p>
    <?php endforeach; ?>
    <button class="button button-primary" name="ica_action" value="save">Save settings</button>
    </form></div>
    <?php
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
});

add_action('customize_register', function ($customizer) {
    $customizer->add_section('ica_background', [
        'title' => 'Site background',
        'description' => 'Replace the blueprint on all ten claims pages, including the footer and audit panel. Remove the image to restore the blueprint.',
    ]);
    $customizer->add_setting('ica_background_image', [
        'default' => 0,
        'sanitize_callback' => 'absint',
    ]);
    $customizer->add_control(new WP_Customize_Media_Control($customizer, 'ica_background_image', [
        'section' => 'ica_background',
        'label' => 'Background image',
        'mime_type' => 'image',
    ]));
});

add_action('wp', function () {
    if (!is_page() || post_password_required()) return;
    $ids = get_option('ica_pages', []);
    $slug = array_search(get_queried_object_id(), $ids, true);
    if (!$slug || !isset(ica_routes()[$slug])) return;
    $route = ica_routes()[$slug];
    $base = get_template_directory_uri() . '/build';
    $public = array_fill_keys(['phone','address','hours','privacy','booking','image'], '');
    $config = array_replace($public, array_intersect_key(get_option('ica_settings', []), $public));
    $config['endpoint'] = admin_url('admin-ajax.php?action=ica_audit', 'relative');
    if (!$config['privacy']) $config['privacy'] = get_privacy_policy_url();
    $config['assets'] = $base;
    foreach ($ids as $key => $id) {
        $path = $key === 'home' ? '/' : "/$key/";
        $config['urls'][$path] = get_post_status($id) === 'draft' && current_user_can('edit_post', $id)
            ? get_preview_post_link($id) : get_permalink($id);
        if ($slug === $key) $config['path'] = $path;
    }
    add_action('ica_page', function () use ($slug, $config) {
        $defaults = json_decode(file_get_contents(__DIR__ . '/defaults.json'), true);
        $digits = preg_replace('/\D/', '', $config['phone'] ?: $defaults['phone']);
        $tokens = [
            '__ICA_ASSETS__' => esc_url($config['assets']),
            '__ICA_PRIVACY__' => esc_url($config['privacy']),
            '__ICA_tel__' => 'tel:+' . (strlen($digits) === 10 ? '1' : '') . $digits,
        ];
        foreach (['phone','hours','address'] as $field) {
            $tokens["__ICA_{$field}__"] = esc_html($config[$field] !== '' ? $config[$field] : $defaults[$field]);
        }
        foreach (ica_routes() as $key => $route) {
            $path = $key === 'home' ? '/' : "/$key/";
            $tokens["__ICA_URL_{$key}__"] = esc_url($config['urls'][$path] ?? $path);
        }
        $suffix = $config['privacy'] ? '-privacy' : '';
        // Trusted build output. Each runtime substitution is escaped above.
        $template = require __DIR__ . "/views/$slug$suffix.php";
        echo strtr($template, $tokens);
    });
    add_filter('pre_get_document_title', fn() => esc_html($route['title']));
    // Start the logo and module graph before WordPress prints footer scripts.
    add_action('wp_head', function () use ($route, $base) {
        echo '<link rel="preload" as="image" fetchpriority="high" href="' . esc_url("$base/claims-logo-720.webp") . '">';
        foreach (array_merge([$route['script']], $route['imports']) as $module) {
            echo '<link rel="modulepreload" href="' . esc_url("$base/$module") . '">';
        }
        if (!is_user_logged_in()) {
            echo '<script type="speculationrules">{"prefetch":[{"source":"document","where":{"selector_matches":"#primary a:not([aria-current])"},"eagerness":"moderate"}]}</script>';
        }
    }, 1);
    add_action('wp_enqueue_scripts', function () use ($route, $base) {
        foreach ($route['styles'] as $i => $style) {
            wp_enqueue_style("ica-$i", "$base/$style", [], null);
        }
        // Let the browser swap complete documents without fading the UI out.
        wp_add_inline_style('ica-0', '@view-transition { navigation: none; }');
        $image = wp_get_attachment_image_url(get_theme_mod('ica_background_image', 0), 'full');
        if ($image) {
            $url = wp_json_encode(esc_url_raw($image), JSON_HEX_TAG | JSON_UNESCAPED_SLASHES);
            wp_add_inline_style('ica-0', "body.ica-app { --claims-background: url($url); }");
        }
        wp_enqueue_script_module('ica-page', $base . '/' . $route['script'], [], null);
    });
    add_action('wp_head', function () use ($route, $config, $base) {
        echo '<script>window.infiniteClaims=' . wp_json_encode($config, JSON_HEX_TAG | JSON_HEX_AMP) . ';</script>';
        if (!has_site_icon()) echo '<link rel="icon" href="' . esc_url("$base/logo.png") . '">';
        echo '<meta name="description" content="' . esc_attr($route['description']) . '">';
        foreach (['title'=>$route['title'], 'description'=>$route['description'], 'type'=>'website', 'url'=>get_permalink(), 'image'=>$config['image']] as $key=>$value) {
            if ($value) echo '<meta property="og:' . esc_attr($key) . '" content="' . esc_attr($value) . '">';
        }
    });
    add_filter('body_class', function ($classes) {
        $classes[] = 'ica-app';
        return $classes;
    });
});
