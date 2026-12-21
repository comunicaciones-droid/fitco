<?php
/**
 * Template Name: Compra Fitco (pagar)
 *
 * Pagina de compra: el cliente elige plan y complementos, deja sus datos, acepta
 * las condiciones y paga. Sin ?c= es la pagina publica; con ?c= abre la propuesta
 * que armo el ejecutivo en /cotizaciones.
 * La pasarela de pago no esta integrada: la seccion 5 (#fpg-pasarela) queda lista
 * para conectarla; window.FitcoPago.pedido() da los datos de la compra.
 * No se indexa (noindex): los links de propuesta llevan datos del cliente.
 * Contenido en pagar/body.html; precios y complementos en pagar/pag.js.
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
		$dir = get_stylesheet_directory_uri() . '/pagar/';
		$ver = '2.0.0';
		wp_enqueue_style( 'fitco-pagar', $dir . 'pag.css', array(), $ver );
		wp_enqueue_script( 'fitco-pagar', $dir . 'pag.js', array(), $ver, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	},
	999
);

/* Que ningun buscador la indexe: los links de propuesta llevan datos del cliente. */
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
/* Sin el boton flotante de WhatsApp (Joinchat): la ayuda por WhatsApp va en el resumen. */
add_filter( 'joinchat_show', '__return_false', 999 );
add_filter( 'wpseo_robots', function () { return 'noindex, nofollow'; }, 999 );
if ( ! headers_sent() ) {
	header( 'X-Robots-Tag: noindex, nofollow', true );
}

add_filter(
	'body_class',
	function ( $classes ) {
		$classes[] = 'fpag-page';
		return $classes;
	}
);

$fpag_dir = get_stylesheet_directory_uri() . '/pagar/';
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preload" href="https://www.fitcolatam.com/wp-content/uploads/2026/12/fitco-home-Inter-Variable.ttf" as="font" type="font/ttf" crossorigin>
<title>Fitco · Elige tu plan y paga</title>
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php
$fpag_body = get_stylesheet_directory() . '/pagar/body.html';
if ( is_readable( $fpag_body ) ) {
	echo str_replace( '%%PAG%%', esc_url( $fpag_dir ), (string) file_get_contents( $fpag_body ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
?>
<?php wp_footer(); ?>
</body>
</html>
