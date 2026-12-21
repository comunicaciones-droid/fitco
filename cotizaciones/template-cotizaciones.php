<?php
/**
 * Template Name: Armar propuesta (ejecutivos) Fitco
 *
 * Herramienta interna para que los ejecutivos de ventas armen una cotizacion y
 * generen el link de pago para el cliente. Pagina oculta: no va en menus, no se
 * indexa (noindex) y no aparece en el sitemap.
 * Carga solo sus propios estilos y scripts (carpeta cotizaciones/). El contenido
 * esta en cotizaciones/body.html; precios y add-ons en cotizaciones/cot.js.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'wp_enqueue_scripts',
	function () {
		$styles = wp_styles();
		foreach ( (array) $styles->queue as $handle ) {
			$src = isset( $styles->registered[ $handle ] ) ? (string) $styles->registered[ $handle ]->src : '';
			if ( str_contains( $src, '/themes/' ) || str_contains( $src, '/elementor' ) || str_contains( $handle, 'elementor' ) ) {
				wp_dequeue_style( $handle );
			}
		}
		$dir = get_stylesheet_directory_uri() . '/cotizaciones/';
		$ver = '3.0.0';
		wp_enqueue_style( 'fitco-cotizaciones', $dir . 'cot.css', array(), $ver );
		wp_enqueue_script( 'fitco-cotizaciones', $dir . 'cot.js', array(), $ver, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	},
	999
);

/* Pagina privada: que ningun buscador la indexe ni siga sus links. */
add_filter(
	'wp_robots',
	function ( $robots ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
		unset( $robots['index'], $robots['follow'], $robots['max-image-preview'] );
		return $robots;
	},
	999
);
/* Sin el boton flotante de WhatsApp (Joinchat) en esta pagina. */
add_filter( 'joinchat_show', '__return_false', 999 );
add_filter( 'wpseo_robots', function () { return 'noindex, nofollow'; }, 999 );
if ( ! headers_sent() ) {
	header( 'X-Robots-Tag: noindex, nofollow', true );
}

add_filter(
	'body_class',
	function ( $classes ) {
		$classes[] = 'fcot-page';
		return $classes;
	}
);

$fcot_dir = get_stylesheet_directory_uri() . '/cotizaciones/';
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preload" href="https://www.fitcolatam.com/wp-content/uploads/2026/12/fitco-home-Inter-Variable.ttf" as="font" type="font/ttf" crossorigin>
<title>Fitco · Armar propuesta</title>
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php
$fcot_body = get_stylesheet_directory() . '/cotizaciones/body.html';
if ( is_readable( $fcot_body ) ) {
	echo str_replace( '%%COT%%', esc_url( $fcot_dir ), (string) file_get_contents( $fcot_body ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
?>
<?php wp_footer(); ?>
</body>
</html>
