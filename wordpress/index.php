<?php defined('ABSPATH') || exit; ?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php if (in_array('ica-app', get_body_class(), true)) : ?>
<div id="root"><?php do_action('ica_page'); ?></div>
<noscript>Enable JavaScript to use the menu and submit forms.</noscript>
<?php else : ?>
<main style="max-width: 52rem; margin: 3rem auto; padding: 1rem">
<a href="<?php echo esc_url(home_url('/')); ?>"><?php bloginfo('name'); ?></a>
<?php if (is_404()) : ?><h1>Page not found</h1><?php endif; ?>
<?php while (have_posts()) : the_post(); ?>
<article><h1><?php the_title(); ?></h1><?php the_content(); ?></article>
<?php endwhile; the_posts_navigation(); ?>
</main>
<?php endif; ?>
<?php wp_footer(); ?>
</body>
</html>
