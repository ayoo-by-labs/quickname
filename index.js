// The Sage design tokens, fonts, icons, shapes and favicons come from the branding submodule
// (ayoo-by/branding), imported as modules (see the [[rules]] in wrangler.toml), so this file
// keeps no copy of them. Bump the submodule to pick up a brand change.
import sageTokens from "./branding/tokens/tokens.css";
import sunIcon from "./branding/icons/sun.svg";
import monitorIcon from "./branding/icons/monitor.svg";
import moonIcon from "./branding/icons/moon.svg";
import cookie9Shape from "./branding/shapes/cookie-9.svg";
import clover4Shape from "./branding/shapes/clover-4.svg";
import pillShape from "./branding/shapes/pill.svg";
import sunnyShape from "./branding/shapes/sunny.svg";
import softBurstShape from "./branding/shapes/soft-burst.svg";
import gemShape from "./branding/shapes/gem.svg";
import faviconSvg from "./branding/favicons/favicon.svg";
import faviconIco from "./branding/favicons/favicon.ico";
import favicon96 from "./branding/favicons/favicon-96x96.png";
import appleTouchIcon from "./branding/favicons/apple-touch-icon.png";
import frauncesLatin from "./branding/fonts/Fraunces-Variable-latin.woff2";
import frauncesLatinExt from "./branding/fonts/Fraunces-Variable-latin-ext.woff2";
import frauncesItalicLatin from "./branding/fonts/Fraunces-Italic-Variable-latin.woff2";
import frauncesItalicLatinExt from "./branding/fonts/Fraunces-Italic-Variable-latin-ext.woff2";
import interLatin from "./branding/fonts/Inter-Variable-latin.woff2";
import interLatinExt from "./branding/fonts/Inter-Variable-latin-ext.woff2";

addEventListener("fetch", (event) => {
	// The number of elements used here should [at least] be:
	//    Sets (Different Nonces) * Nonce Length * 7
	// where 7 denotes the number of Uint8 elements that cryptoRandom()
	// requires to match the resolution of Math.random().
	let randValues = crypto.getRandomValues(new Uint8Array(616));
	let time = Date.now();
	event.respondWith(
		handleRequest(event.request, randValues, time).catch(
			(err) => new Response(err.stack, { status: 500 })
		)
	);
});

const totpSecret = (typeof TOTP_SECRET !== 'undefined') ? TOTP_SECRET : "";

function cryptoRandom(genArray) {
	let tmpArray = [];

	genArray.forEach(function (ele, index) {
		tmpArray[index] = ele.toString();
		if (ele.toString().length < 3) {
			if (((index === 0) && (Math.random() < 0.1)) || (Math.random() < 0.5)) {
				tmpArray[index] = ("0" + ele);
			}
		}
	});

	return Number("0." + tmpArray.join(""));
}

async function getOtp(secret, time) {
	let arrayToHex = arr =>
		arr.reduce((str, byte) => str + byte.toString(16).padStart(2, "0"), "");

	let base32ToHex = function (src) {
		let bits = "";
		const charlist = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
		let hex = "";
		for (let i = 0; i < src.length; i++) {
			let val = charlist.indexOf(src.charAt(i).toUpperCase());
			bits += padLeft(val.toString(2), 5, '0');
		}
		for (let i = 0; i + 4 <= bits.length; i += 4) {
			let chunk = bits.substr(i, 4);
			hex = hex + parseInt(chunk, 2).toString(16);
		}
		return hex;
	};

	let decToHex = float =>
		((float < 15.5 ? "0" : "") + Math.round(float).toString(16));

	let hexToArray = str =>
		new Uint8Array(str.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));

	let hexToDec = str =>
		parseInt(str, 16);

	let padLeft = function (src, l, p) {
		if (l + 1 >= src.length) {
			src = Array(l + 1 - src.length).join(p) + src;
		}
		return src;
	};

	const epoch = Math.round(time / 1000.0);
	const counter = padLeft(decToHex(Math.floor(epoch / 30)), 16, "0");
	const keyObj = await crypto.subtle.importKey(
		"raw",
		hexToArray(base32ToHex(secret)),
		{ name: "HMAC", hash: { name: "SHA-1" } },
		false,
		["sign"]
	);
	const hmac = arrayToHex(new Uint8Array(await crypto.subtle.sign("HMAC", keyObj, hexToArray(counter))));
	const offset = hexToDec(hmac.substring(hmac.length - 1));
	const otp = (hexToDec(hmac.substr(offset * 2, 8)) & hexToDec("7fffffff")) + "";
	return (otp).substr(otp.length - 6, 6);
}

// The eagle favicon (branding/favicons/favicon.svg). Both <link rel=icon> tags and the
// /awnvbg PWA icon derive from this one string.
const icon = faviconSvg;
const iconHref = `data:image/svg+xml;base64,${btoa(icon)}`;
// Raster/ICO favicons served at their canonical paths (see the GET dispatch below), so
// browsers that hard-request /favicon.ico or iOS that probes /apple-touch-icon.png get the
// eagle too, not a stale browser-cached icon. They are branding/favicons/* as bytes.
const faviconHeaders = (ct) => ({ "content-type": ct, "cache-control": "public, max-age=86400" });

// Fraunces and Inter (branding/fonts), served at /qnfont/<file> for the @font-face rules in
// tokens.css, which point at ../fonts/. Keys are lowercase because the path is lowercased.
const sageFonts = {
	"fraunces-variable-latin.woff2": frauncesLatin,
	"fraunces-variable-latin-ext.woff2": frauncesLatinExt,
	"fraunces-italic-variable-latin.woff2": frauncesItalicLatin,
	"fraunces-italic-variable-latin-ext.woff2": frauncesItalicLatinExt,
	"inter-variable-latin.woff2": interLatin,
	"inter-variable-latin-ext.woff2": interLatinExt,
};
const sageTokensCss = sageTokens.replaceAll('url("../fonts/', 'url("/qnfont/');

// Renders a branding icon the way the Sage theme's icon partial does.
const sageIcon = (svg) => svg.trim().replace(/^<svg[^>]*>/, '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">');

// The shape field behind the hero stage: the same six Material 3 Expressive shapes, in the same
// order and tones, as the ayoo.by theme's shapes partial. Each is name:tone, the tone a .shape--<tone> colour.
const sageShapes = [[cookie9Shape, "a"], [clover4Shape, "b"], [pillShape, "c"], [sunnyShape, "a"], [softBurstShape, "b"], [gemShape, "d"]];
const shapeField = `<div class="shapes shapes--hero" aria-hidden="true">${sageShapes.map(([svg, tone]) => `<span class="shape shape--${tone}"><svg viewBox="0 0 100 100" focusable="false"><path fill="currentColor" d="${/\sd="([^"]+)"/.exec(svg)[1]}"/></svg></span>`).join("")}</div>`;

// Paths the GET dispatch serves itself; a submitted alias must not shadow them.
// Compared against the already-lowercased alias, so the entries stay lowercase.
// "qnmesh" served the retired WebGL mesh-gradient library and stays reserved.
const reservedPaths = ["awnvbg", "c2vydmljzs13b3jrzxi", "qnmesh"];

async function handleRequest(request, randValues, time) {
	// Nonce generation must occur prior to defining response bodies.
	const imageNonce = nonceGenerator(randValues, 1);
	const manifestNonce = nonceGenerator(randValues, 2);
	const scriptNonce = nonceGenerator(randValues, 3);
	const styleNonce = nonceGenerator(randValues, 4);

	// The two HTML documents differ only in their titles and hero copy; the
	// head, styling, topbar, and tail scripts are shared and defined once here.
	const sageStyle = `<style nonce="${styleNonce}">
		/* ---- Design tokens ---------------------------------------------------
		   The shared Sage tokens, springs and font faces from branding/tokens/tokens.css
		   (ayoo-by/branding), inlined here. Edit them there, never here. */
${sageTokensCss}
		/* Sage uses three materials, each with one job: Liquid Glass for the chrome that
		   floats (the hero stage, the theme switch), neumorphic surfaces for content on
		   the canvas (the form tray, its fields and button), and Material 3 Expressive
		   for colour roles, corner shapes, press morphs and spring motion. */

		/* ---- Reset ---------------------------------------------------------- */
		*, *::before, *::after { box-sizing: border-box; }
		* { margin: 0; }
		html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
		body {
			font-family: var(--font-sans);
			font-weight: 400;
			color: var(--on-surface);
			background: var(--surface);
			line-height: 1.6;
			overflow-x: hidden;
			-webkit-font-smoothing: antialiased;
			text-rendering: optimizeLegibility;
			min-height: 100dvh;
		}
		img, svg, video { display: block; max-width: 100%; }
		a { color: inherit; text-decoration: none; }
		button { font: inherit; color: inherit; cursor: pointer; border: 0; background: none; }
		::selection { background: var(--primary-container); color: var(--on-primary-container); }

		h1, h2, h3, h4 {
			font-family: var(--font-display);
			font-weight: 500;
			line-height: 1.05;
			letter-spacing: -0.02em;
			color: var(--on-surface);
			font-optical-sizing: auto;
		}

		/* Focus visibility (a11y): the M3 ring, 3px of secondary 2px outside. */
		:where(a, button, input, [tabindex]):focus-visible {
			outline: 3px solid var(--secondary);
			outline-offset: 2px;
			border-radius: var(--corner-small);
		}

		/* ---- Shapes: the expressive backdrop ----------------------------------
		   Material 3 Expressive shapes in the sage containers, drifting slowly behind
		   the glass stage. Decorative only. */
		.shapes { position: absolute; overflow: hidden; pointer-events: none; }
		.shape { position: absolute; display: block; aspect-ratio: 1; will-change: transform; }
		.shape svg { width: 100%; height: 100%; }
		.shape--a { color: var(--primary-container); }
		.shape--b { color: var(--secondary-container); }
		.shape--c { color: var(--tertiary-container); }
		.shape--d { color: var(--surface-container-highest); }
		.shapes--hero {
			top: var(--pad-y); left: var(--pad-x);
			width: calc(100% - 2 * var(--pad-x));
			height: calc(100% - 2 * var(--pad-y));
			z-index: 0;
			border-radius: var(--corner-extra-extra-large);
			background: var(--surface-container);
		}
		.shapes--hero .shape:nth-child(1) { width: 30%; left: -6%; top: -14%; animation: shape-drift-1 38s var(--ease-ambient) infinite alternate; }
		.shapes--hero .shape:nth-child(2) { width: 22%; right: -4%; top: 6%; animation: shape-drift-2 44s var(--ease-ambient) infinite alternate; }
		.shapes--hero .shape:nth-child(3) { width: 18%; left: 41%; top: 36%; animation: shape-drift-3 52s var(--ease-ambient) infinite alternate; }
		.shapes--hero .shape:nth-child(4) { width: 24%; left: 5%; bottom: -14%; animation: shape-drift-2 48s var(--ease-ambient) infinite alternate-reverse; }
		.shapes--hero .shape:nth-child(5) { width: 20%; right: 12%; bottom: -10%; animation: shape-drift-1 41s var(--ease-ambient) infinite alternate-reverse; }
		.shapes--hero .shape:nth-child(6) { width: 10%; left: 66%; top: 56%; animation: shape-drift-3 36s var(--ease-ambient) infinite alternate; }
		@media (max-aspect-ratio: 4/5) {
			.shapes--hero .shape:nth-child(1) { width: 70%; left: -22%; top: -6%; }
			.shapes--hero .shape:nth-child(2) { width: 52%; right: -18%; top: 20%; }
			.shapes--hero .shape:nth-child(3) { width: 40%; left: 30%; top: 44%; }
			.shapes--hero .shape:nth-child(4) { width: 60%; left: -14%; bottom: -6%; }
			.shapes--hero .shape:nth-child(5) { width: 46%; right: -12%; bottom: 16%; }
			.shapes--hero .shape:nth-child(6) { width: 22%; left: 58%; top: 64%; }
		}
		@keyframes shape-drift-1 { to { transform: translate(6%, 8%) rotate(42deg) scale(1.08); } }
		@keyframes shape-drift-2 { to { transform: translate(-7%, 6%) rotate(-36deg) scale(1.06); } }
		@keyframes shape-drift-3 { to { transform: translate(5%, -7%) rotate(60deg) scale(0.94); } }

		/* ---- Theme switch: an M3 Expressive connected toggle group -----------
		   Options are round at rest, square their corners while pressed, and settle
		   on corner-medium when selected. On the stage it is the one tinted control:
		   primary glass with on-primary icons. */
		.theme-switch {
			position: relative;
			display: inline-flex; align-items: center; gap: 0.15rem;
			padding: 0.25rem; border-radius: var(--corner-full);
			background: var(--primary);
			box-shadow: 0 10px 24px -12px rgba(50, 60, 35, 0.6), inset 0 1px 0 0 rgba(255, 255, 255, 0.32), inset 0 0 0 1px rgba(255, 255, 255, 0.14);
		}
		[data-theme="dark"] .theme-switch { box-shadow: 0 10px 24px -12px rgba(0, 0, 0, 0.7), inset 0 1px 0 0 rgba(255, 255, 255, 0.4), inset 0 0 0 1px rgba(255, 255, 255, 0.2); }
		.theme-switch__btn {
			position: relative; isolation: isolate;
			display: inline-flex; align-items: center; justify-content: center;
			width: 2.25rem; height: 2.25rem; border-radius: var(--corner-full);
			color: color-mix(in srgb, var(--on-primary) 74%, transparent);
			transition:
				border-radius var(--spring-fast-spatial-duration) var(--spring-fast-spatial),
				background-color var(--spring-fast-effects-duration) var(--spring-fast-effects),
				color var(--spring-fast-effects-duration) var(--spring-fast-effects);
		}
		.theme-switch__btn::before {
			content: ""; position: absolute; inset: 0; z-index: -1;
			border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none;
			transition: opacity var(--spring-fast-effects-duration) var(--spring-fast-effects);
		}
		.theme-switch__btn:hover { color: var(--on-primary); }
		.theme-switch__btn:hover::before { opacity: var(--state-hover); }
		.theme-switch__btn:active { border-radius: var(--corner-small); }
		.theme-switch__btn:active::before { opacity: var(--state-pressed); }
		.theme-switch__btn .ico { width: 1.1rem; height: 1.1rem; }
		.theme-switch__btn.is-active { background: color-mix(in srgb, var(--on-primary) 20%, transparent); color: var(--on-primary); border-radius: var(--corner-medium); }

		/* ---- Hero: a Liquid Glass stage over the shape field ------------------ */
		.hero { position: relative; }
		.hero__stage {
			position: relative; z-index: 1;
			border-radius: var(--corner-extra-extra-large);
			overflow: hidden;
			background: var(--glass-fill-clear);
			-webkit-backdrop-filter: blur(var(--glass-blur-clear)) saturate(var(--glass-saturate-clear));
			backdrop-filter: blur(var(--glass-blur-clear)) saturate(var(--glass-saturate-clear));
			box-shadow: inset 0 0 0 1px var(--glass-rim), inset 0 1px 0 0 var(--glass-highlight), inset 0 -24px 48px -36px var(--glass-highlight);
			display: flex; flex-direction: column; align-items: center; justify-content: center;
		}
		/* The light the glass catches from the upper left: static, the shapes behind do the moving. */
		.hero__stage::before {
			content: ""; position: absolute; inset: 0; z-index: 0; pointer-events: none;
			background: linear-gradient(150deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.08) 30%, transparent 55%);
		}
		[data-theme="dark"] .hero__stage::before {
			background: linear-gradient(150deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.02) 30%, transparent 55%);
		}

		/* Top bar */
		.hero__topbar {
			position: absolute; top: 0; left: 0; right: 0; z-index: 4;
			display: flex; align-items: center; justify-content: flex-end;
			padding: clamp(1rem, 2.4vw, 1.6rem) clamp(1.2rem, 3vw, 2.2rem);
		}

		/* Centred headline */
		.hero__head { position: relative; z-index: 2; width: 100%; max-width: 60rem; padding: 0 clamp(1.25rem, 5vw, 2rem); text-align: center; display: flex; flex-direction: column; align-items: center; }
		.hero h1 { font-size: clamp(2.9rem, 9.5vw, 6.8rem); font-weight: 600; letter-spacing: -0.035em; line-height: 1.02; margin: 0; }
		/* The first part takes primary at the emphasised weight and the second stays
		   on-surface italic 400. The right padding stops the italic final letter from
		   being clipped. */
		.hero__fn { color: var(--primary); }
		.hero__ln { color: var(--on-surface); font-style: italic; font-weight: 400; padding-right: 0.12em; }

		/* Hero responsive */
		@media (max-width: 620px) {
			.hero__stage { border-radius: 1.75rem; }
			.shapes--hero { border-radius: 1.75rem; }
			.hero__topbar { padding: 0.9rem 1rem; }
		}

		/* ---- No-scroll home: hero fills the viewport -------------------------- */
		body.is-home { height: 100dvh; overflow: hidden; display: flex; flex-direction: column; }
		body.is-home main { flex: 1; min-height: 0; min-width: 0; display: flex; flex-direction: column; }
		body.is-home .hero {
			flex: 1; min-height: 0; min-width: 0; display: flex; flex-direction: column;
			--pad-y: clamp(1rem, 3vh, 2.25rem);
			--pad-x: clamp(1.25rem, 4vw, 3rem);
			padding: var(--pad-y) var(--pad-x);
		}
		body.is-home .hero__stage { flex: 1; min-height: 0; min-width: 0; }

		/* ---- Entrance animations ---------------------------------------------- */
		/* Entrances ride the slow spatial spring, so they settle with M3 Expressive's
		   slight overshoot; opacity rides the effects spring, which never overshoots. */
		@keyframes fade-up   { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
		@keyframes fade-in   { from { opacity: 0; } to { opacity: 1; } }

		.enter { opacity: 0; animation: fade-up var(--spring-slow-spatial-duration) var(--spring-slow-spatial) forwards; animation-delay: var(--d, 0s); }
		.enter--fade { animation-name: fade-in; animation-duration: var(--spring-slow-effects-duration); animation-timing-function: var(--spring-slow-effects); }

		/* ---- Form: a neumorphic tray resting on the glass ---------------------
		   The tray is opaque canvas, so the fields can be true neumorphic wells and
		   the button a true raised surface; the glass around it stays one layer. */
		.tagline { margin-top: 1rem; color: var(--on-surface-variant); font-size: clamp(1rem, 1.4vw, 1.12rem); }
		.tagline s { color: var(--on-surface-variant); }
		.qn-form {
			margin-top: 1.8rem; width: 100%; max-width: 27rem;
			display: flex; flex-direction: column; gap: 0.85rem;
			padding: 1.25rem;
			border-radius: var(--corner-extra-large);
			background: var(--surface);
			box-shadow: var(--neu-raised-lg);
		}
		/* Fields are inset wells with an M3 active indicator along the bottom (outline,
		   3:1), which gives each field an edge that passes on its own. */
		.field {
			width: 100%; min-height: 3rem; padding: 0.75rem 1.2rem; text-align: center; font: inherit; color: var(--on-surface);
			background: var(--surface); border: 0; border-radius: var(--corner-large-increased);
			outline: 0;
			box-shadow: var(--neu-inset), inset 0 -1px 0 0 var(--outline);
			transition: box-shadow var(--spring-fast-effects-duration) var(--spring-fast-effects);
		}
		.field::placeholder { color: var(--on-surface-variant); opacity: 1; }
		.field:focus-visible { outline: 3px solid var(--secondary); outline-offset: 2px; box-shadow: var(--neu-inset), inset 0 -2px 0 0 var(--primary); }
		/* The filled button: primary, extruded like the rest of the tray, pressed inset
		   with the M3 Expressive press morph. */
		.btn {
			position: relative; isolation: isolate;
			display: inline-flex; align-items: center; justify-content: center; gap: 0.55rem;
			min-height: 2.75rem; padding: 0.7rem 1.6rem; margin-top: 0.2rem;
			border-radius: var(--corner-full);
			font-weight: 600; font-size: 0.95rem;
			background: var(--primary); color: var(--on-primary);
			box-shadow: var(--neu-raised);
			transition:
				border-radius var(--spring-fast-spatial-duration) var(--spring-fast-spatial),
				transform var(--spring-fast-spatial-duration) var(--spring-fast-spatial),
				box-shadow var(--spring-fast-effects-duration) var(--spring-fast-effects);
		}
		.btn::before {
			content: ""; position: absolute; inset: 0; z-index: -1;
			border-radius: inherit; background: currentColor; opacity: 0; pointer-events: none;
			transition: opacity var(--spring-fast-effects-duration) var(--spring-fast-effects);
		}
		.btn:hover::before { opacity: var(--state-hover); }
		.btn:active { border-radius: var(--corner-medium); box-shadow: var(--neu-inset-sm); transform: scale(0.98); }
		.btn:active::before { opacity: var(--state-pressed); }
		.qn-form .btn { align-self: center; }
		.status { display: block; min-height: 1.4em; color: var(--on-surface-variant); font-size: 0.95rem; }
		.status:empty { display: none; }
		.status a { color: var(--primary); text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--outline-variant); font-weight: 500; }

		/* ---- Entrance stagger delays ------------------------------------------- */
		.hero__topbar .enter { --d: .1s; }
		.hero__head .enter:nth-child(1) { --d: .08s; }
		.hero__head .enter:nth-child(2) { --d: .16s; }
		.hero__head .enter:nth-child(3) { --d: .24s; }

		/* ---- 404 heading + sad face ---------------------------------------------
		   Scoped under .hero so it outranks the .hero h1 size, which it otherwise lost to. */
		.hero .oops { font-family: var(--font-display); font-optical-sizing: auto; font-weight: 600; font-style: normal; color: var(--on-surface); font-size: clamp(2rem, 6vw, 3.4rem); line-height: 1.06; letter-spacing: -0.02em; text-wrap: balance; }
		.sad { margin-top: 0.8rem; font-family: var(--font-display); font-size: clamp(1.8rem, 6vw, 2.6rem); color: var(--on-surface-variant); }

		/* ---- Accessibility settings ---------------------------------------------- */
		@media (prefers-reduced-transparency: reduce) {
			.hero__stage { background: var(--surface-container-low); -webkit-backdrop-filter: none; backdrop-filter: none; }
			.hero__stage::before { display: none; }
		}
		@media (prefers-contrast: more) {
			.hero__stage { --glass-rim: var(--outline); }
			.qn-form, .btn { outline: 1px solid var(--outline); outline-offset: -1px; }
			.field { box-shadow: var(--neu-inset), inset 0 0 0 1px var(--outline); }
		}

		/* ---- Reduced motion ----------------------------------------------------- */
		@media (prefers-reduced-motion: reduce) {
			html { scroll-behavior: auto; }
			*, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
			.enter { opacity: 1 !important; transform: none !important; }
			/* The shape field holds still in its resting arrangement. */
			.shape { animation: none !important; }
			.btn:active { transform: none; }
		}
	</style>`;

	const themeInit = `<script nonce="${scriptNonce}">
	(function(){try{var u=new URLSearchParams(location.search).get("theme");var p=u||localStorage.getItem("theme")||"auto";var m=p==="auto"?(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"):p;var d=document.documentElement;d.dataset.theme=m;d.dataset.themePref=p;var mc=document.querySelector("meta[name=theme-color]");if(mc)mc.content=m==="dark"?"#0f1622":"#f3f0e7";}catch(e){}})();
	</script>`;

	const pageHead = (title) => `<head>
	<meta name="viewport" content="initial-scale=1.0, width=device-width">

	<title>${title}</title>

	<link rel="icon" href="/favicon.ico" sizes="32x32">
	<link rel="icon" type="image/svg+xml" nonce="${imageNonce}" href="${iconHref}">
	<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

	<link rel="manifest" nonce="${manifestNonce}" href="data:application/json;base64,ewoJIm5hbWUiOiAiUXVpY2tuYW1lIiwKCSJkZXNjcmlwdGlvbiI6ICJOb3QgeW91ciBhdmVyYWdlIGxpbmsgc2hvcnRlbmVyLiIsCgkiaWNvbnMiOiBbCgkJewoJCQkic3JjIjogImh0dHBzOi8vcXVpY2tuYS5tZS9hd252YmciLAoJCQkic2l6ZXMiOiAiMTkyeDE5MiIsCgkJCSJ0eXBlIjogImltYWdlL3N2Zyt4bWwiCgkJfSwKCQl7CgkJCSJzcmMiOiAiaHR0cHM6Ly9xdWlja25hLm1lL2F3bnZiZyIsCgkJCSJzaXplcyI6ICI1MTJ4NTEyIiwKCQkJInR5cGUiOiAiaW1hZ2Uvc3ZnK3htbCIKCQl9CgldLAoJInN0YXJ0X3VybCI6ICJodHRwczovL3F1aWNrbmEubWUiLAoJImRpc3BsYXkiOiAic3RhbmRhbG9uZSIsCgkiYmFja2dyb3VuZF9jb2xvciI6ICIjZjNmMGU3IiwKCSJ0aGVtZV9jb2xvciI6ICIjZjNmMGU3IiwKCSJwcmVmZXJfcmVsYXRlZF9hcHBsaWNhdGlvbnMiOiBmYWxzZQp9Cg==">

	<meta name="theme-color" content="#f3f0e7">

	${themeInit}

	${sageStyle}
</head>`;

	const heroTopbar = `				<div class="hero__topbar">
					<div class="theme-switch enter enter--fade" role="group" aria-label="Colour theme">
						<button class="theme-switch__btn" type="button" data-theme-set="light" aria-label="Light theme" title="Light">${sageIcon(sunIcon)}</button>
						<button class="theme-switch__btn" type="button" data-theme-set="auto" aria-label="Match system theme" title="System">${sageIcon(monitorIcon)}</button>
						<button class="theme-switch__btn" type="button" data-theme-set="dark" aria-label="Dark theme" title="Dark">${sageIcon(moonIcon)}</button>
					</div>
				</div>`;

	const pageScripts = `	<script nonce="${scriptNonce}">
	(function(){
		var root = document.documentElement;
		var mql = matchMedia("(prefers-color-scheme:dark)");
		var resolve = function(p){ return p==="auto" ? (mql.matches?"dark":"light") : p; };
		var btns = [].slice.call(document.querySelectorAll(".theme-switch__btn[data-theme-set]"));
		function paintBtns(pref){ btns.forEach(function(b){ var on=b.dataset.themeSet===pref; b.classList.toggle("is-active",on); b.setAttribute("aria-pressed",String(on)); }); }
		function apply(pref){
			var mode = resolve(pref);
			root.dataset.theme=mode; root.dataset.themePref=pref;
			try { localStorage.setItem("theme",pref); } catch(e){}
			var mc=document.querySelector("meta[name=theme-color]"); if(mc) mc.content=mode==="dark"?"#0f1622":"#f3f0e7";
			paintBtns(pref);
		}
		btns.forEach(function(b){ b.addEventListener("click", function(){ apply(b.dataset.themeSet); }); });
		mql.addEventListener("change", function(){ if((root.dataset.themePref||"auto")==="auto") apply("auto"); });
		paintBtns(root.dataset.themePref||"auto");
	})();
	</script>
	<script nonce="${scriptNonce}">
		if ('serviceWorker' in navigator) {
			navigator.serviceWorker.register("c2VydmljZS13b3JrZXI");
		}
	</script>`;

	const errorBody = `<!DOCTYPE html>
<html lang="en-GB">

${pageHead(randomTitle())}

<body class="is-home">
	<main>
		<section class="hero">
			${shapeField}
			<div class="hero__stage">
${heroTopbar}
				<div class="hero__head">
					<h1 class="oops enter">This is not the page you were looking for<span class="hero__fn">.</span></h1>
					<p class="sad enter">:'(</p>
				</div>
			</div>
		</section>
	</main>
${pageScripts}
</body>

</html>`;

	const formBody = `<!DOCTYPE html>
<html lang="en-GB">

${pageHead("Quickname Link Shortener")}

<body class="is-home">
	<main>
		<section class="hero">
			${shapeField}
			<div class="hero__stage">
${heroTopbar}
				<div class="hero__head">
					<h1 class="enter"><span class="hero__fn">Quickna</span><span class="hero__ln">me</span></h1>
					<p class="tagline enter"><s>Not</s> your average link shortener.</p>
					<div class="qn-form enter">
						<input class="field" type="text" id="url" placeholder="URL" required>
						<input class="field" type="text" id="alias" placeholder="Alias (optional)">
						<input class="field" type="text" id="totp" placeholder="TOTP (optional)">
						<!--sse-->
						<button id="submit" class="btn" type="button">Shorten</button>
						<script nonce="${scriptNonce}">
						let pending = false;

						function submitRequest() {
							if (pending) {
								return;
							}
							pending = true;
							document.getElementById("status").innerText = "Shrinking the URL...";
							fetch("/", {
								method: "POST",
								body: JSON.stringify({
									origin: document.getElementById("url").value,
									alias: document.getElementById("alias").value,
									totp: document.getElementById("totp").value
								}),
								headers: {
									"Content-Type": "application/json"
								}
							})
								.then((response) => response.text())
								.then((text) => {
									document.getElementById("status").innerHTML = text;
									const link = document.getElementById("redirLink");
									if (link) {
										navigator.clipboard.writeText(link.href).catch(() => {});
									}
								})
								.catch(() => {
									document.getElementById("status").innerText = "Something went wrong. Please try again.";
								})
								.finally(() => {
									pending = false;
								});
						}

						function submitOnEnter(event) {
							if (event.key === 'Enter') {
								submitRequest();
							}
						}

						document.getElementById("url").addEventListener("keypress", submitOnEnter);
						document.getElementById("alias").addEventListener("keypress", submitOnEnter);
						document.getElementById("totp").addEventListener("keypress", submitOnEnter);
						document.getElementById("submit").addEventListener("click", submitRequest);
					</script>
						<!--/sse-->
						<label class="status" id="status"></label>
					</div>
				</div>
			</div>
		</section>
	</main>
${pageScripts}
</body>

</html>`;

	const serviceWorker = `const CACHE_NAME = 'offline';
const OFFLINE_URL = '/';

self.addEventListener('install', function (event) {
	console.log('[ServiceWorker] Install');

	event.waitUntil((async () => {
		const cache = await caches.open(CACHE_NAME);
		// Setting {cache: 'reload'} in the new request will ensure that the response
		// isn't fulfilled from the HTTP cache; i.e., it will be from the network.
		await cache.add(new Request(OFFLINE_URL, { cache: 'reload' }));
	})());

	self.skipWaiting();
});

self.addEventListener('activate', (event) => {
	console.log('[ServiceWorker] Activate');
	event.waitUntil((async () => {
		// Disable navigation preload if it's supported.
		if ('navigationPreload' in self.registration) {
			await self.registration.navigationPreload.disable();
		}
	})());

	// Tell the active service worker to take control of the page immediately.
	self.clients.claim();
});

self.addEventListener('fetch', function (event) {
	if (event.request.mode === 'navigate') {
		event.respondWith((async () => {
			try {
				const preloadResponse = await event.preloadResponse;
				if (preloadResponse) {
					return preloadResponse;
				}

				const networkResponse = await fetch(event.request);
				return networkResponse;
			} catch (error) {
				console.log('[Service Worker] Fetch failed; returning offline page instead.', error);

				const cache = await caches.open(CACHE_NAME);
				const cachedResponse = await cache.match(OFFLINE_URL);
				return cachedResponse;
			}
		})());
	}
});`

	if (request.method === "GET") {
		let pathname = request.url.replace(/https:\/\/.+?\//g, "");
		pathname = pathname.replace(/http:\/\/.+?\//g, "");
		pathname = pathname.toLowerCase();

		if (pathname != "") {
			if (pathname == "awnvbg") {
				return new Response(icon, { headers: { "content-type": "image/svg+xml" } });
			} else if (pathname == "c2vydmljzs13b3jrzxi") {
				return new Response(serviceWorker, { headers: { "content-type": "application/javascript" } });
			} else if (pathname == "favicon.svg") {
				return new Response(icon, { headers: faviconHeaders("image/svg+xml") });
			} else if (pathname == "favicon.ico") {
				return new Response(faviconIco, { headers: faviconHeaders("image/x-icon") });
			} else if (pathname == "favicon-96x96.png") {
				return new Response(favicon96, { headers: faviconHeaders("image/png") });
			} else if (pathname == "apple-touch-icon.png") {
				return new Response(appleTouchIcon, { headers: faviconHeaders("image/png") });
			} else if (pathname.startsWith("qnfont/") && Object.hasOwn(sageFonts, pathname.slice(7))) {
				return new Response(sageFonts[pathname.slice(7)], { headers: faviconHeaders("font/woff2") });
			}

			let redirectTo = await KV_STORE.get(pathname);
			if (redirectTo !== null) {
				return Response.redirect(redirectTo, 301);
			}
			else {
				return new Response(errorBody, {
					headers: {
						"content-type": "text/html",
						"content-security-policy": `default-src 'none'; base-uri 'self'; connect-src 'self' https://cloudflareinsights.com; form-action 'self'; font-src 'self'; frame-ancestors https://dash.cloudflare.com; img-src data: 'nonce-${imageNonce}' 'self'; manifest-src data: 'nonce-${manifestNonce}'; navigate-to 'self'; prefetch-src 'self'; script-src 'strict-dynamic' 'nonce-${scriptNonce}' 'unsafe-inline'; style-src 'strict-dynamic' 'nonce-${styleNonce}' 'unsafe-inline'; worker-src 'self'`,
						"referrer": "strict-origin",
						"strict-transport-security": "max-age=15768000",
						"x-content-type-options": "nosniff",
						"x-frame-options": "DENY",
						"x-xss-protection": "1; mode=block"
					},
					status: 404
				});
			}
		}
		else {
			return new Response(formBody, {
				headers: {
					"content-type": "text/html",
					"content-security-policy": `default-src 'none'; base-uri 'self'; connect-src 'self' https://cloudflareinsights.com; form-action 'self'; font-src 'self'; frame-ancestors https://dash.cloudflare.com; img-src data: 'nonce-${imageNonce}' 'self'; manifest-src data: 'nonce-${manifestNonce}'; navigate-to 'self'; prefetch-src 'self'; script-src 'strict-dynamic' 'nonce-${scriptNonce}' 'unsafe-inline' https://ajax.cloudflare.com https://static.cloudflareinsights.com; style-src 'strict-dynamic' 'nonce-${styleNonce}' 'unsafe-inline'; worker-src 'self'`,
					"referrer": "strict-origin",
					"strict-transport-security": "max-age=15768000",
					"x-content-type-options": "nosniff",
					"x-frame-options": "DENY",
					"x-xss-protection": "1; mode=block"
				},
			});
		}
	}

	if (request.method === "POST") {
		const jsonData = await request.json();
		// Coerce the attacker-controlled body to strings up front: a missing or non-string
		// field would otherwise crash the string methods below (.replace/.toLowerCase) into
		// a 500 that leaks a stack trace.
		let aliasPath = String(jsonData.alias ?? "");
		let clientTotp = String(jsonData.totp ?? "");
		let originUrl = String(jsonData.origin ?? "");

		// Remove spaces from the OTP as some authenticator apps add them in.
		clientTotp = clientTotp.replace(/\s+/g, "");

		// Handle the OTP verification first as it is time-constrained. Only compute the
		// server OTP when a secret is configured and the client supplied one: getOtp()
		// throws on an empty secret (hexToArray() on an empty string returns null).
		if ((clientTotp !== "") && (totpSecret !== "")) {
			let serverTotp = await getOtp(totpSecret, time);
			if (Number(clientTotp) !== Number(serverTotp)) {
				return new Response("The OTP you have entered was incorrect.");
			}
		}

		// Verify the alias path next, as the originUrl isn't useful if this is borked.
		if (aliasPath == "") {
			let count = 0;
			aliasPath = await randomPath();
			while (await KV_STORE.get(aliasPath) !== null) {
				if (count > 4) {
					return new Response("Random alias generation failed. Please try again later.");
				}
				aliasPath = await randomPath();
				count += 1;
			}
		} else {
			aliasPath = aliasPath.toLowerCase();
			const regexMatch = new RegExp("^[a-z0-9\\-]+$");
			if (!regexMatch.test(aliasPath)) {
				return new Response("The alias path you've entered is invalid. It is limited to alphanumeric characters and hyphens.");
			}
		}

		// Finally, verify the URL.
		if (!await verifyUrl(originUrl)) {
			// This is what browsers do, don't blame me.
			originUrl = "http://" + originUrl;
			if (!await verifyUrl(originUrl)) {
				return new Response("The URL you have entered is invalid.");
			}
		}
		// Reject links that point back at us. Parse the host instead of substring-matching
		// the URL: startsWith() let "https://quickna.me.example.com" pass and false-flagged
		// unrelated hosts (CodeQL js/incomplete-url-substring-sanitization).
		let originHost = "";
		try { originHost = new URL(originUrl).hostname.toLowerCase().replace(/\.$/, ""); } catch (e) { originHost = ""; }
		if ((originHost === "quickna.me") || (originHost === "www.quickna.me")) {
			return new Response("Nice try, but that won't work.");
		}

		// The alias is lowercased above, so the lowercase reserved list matches it.
		if (reservedPaths.includes(aliasPath)) {
			return new Response("This alias entered is reserved, please try again.");

			// If everything checks out, push the value to the key store.
		} else if (await KV_STORE.get(aliasPath) === null) {
			let timeLimit = "";
			// We already verify the OTP above, so just check if we've used one.
			if ((clientTotp !== "") && (totpSecret !== "")) {
				await KV_STORE.put(aliasPath, originUrl);
			} else {
				await KV_STORE.put(aliasPath, originUrl, { expirationTtl: 604800 });
				timeLimit = "for seven days ";
			}
			return new Response(`Your shortened URL has been generated and is available ${timeLimit}at <a id="redirLink" href="https://quickna.me/${aliasPath}">https://quickna.me/${aliasPath}</a>.`);
		} else {
			return new Response("The alias entered is already in use, please try again.");
		}
	}
}

function nonceGenerator(randValues, set) {
	const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
	let nonce = "";

	for (let i = 0; i < 22; i++) {
		// The calculation here is used to provide a unique "section" of
		// entropy taken from that which was generated during the event
		// handler.
		nonce += charset.charAt(Math.floor(cryptoRandom(randValues.slice(((((i + 1) * set) - 1) * 7), (((i + 1) * set) * 7))) * charset.length));
	}
	const ecc = ((nonce || '').match(RegExp(/[0-9]/g)) || []).length.toLocaleString(undefined, {
		minimumIntegerDigits: 2
	});

	return (nonce + ecc);
}

function randomTitle() {
	const emojiList = ["😄", "😃", "😀", "😊", "😉", "😍", "😘", "😚", "😗", "😙", "😜", "😝", "😛", "😳", "😁", "😔", "😌", "😒", "😞", "😣", "😢", "😂", "😭", "😪", "😥", "😰", "😅", "😓", "😩", "😫", "😨", "😱", "😠", "😡", "😤", "😖", "😆", "😋", "😷", "😎", "😴", "😵", "😲", "😟", "😦", "😧", "😈", "👿", "😮", "😬", "😐", "😕", "😯", "😶", "😇", "😏", "😑", "👲", "👳", "👮", "👷", "💂", "👶", "👦", "👧", "👨", "👩", "👴", "👵", "👱", "👼", "👸", "😺", "😸", "😻", "😽", "😼", "🙀", "😿", "😹", "😾", "👹", "👺", "🙈", "🙉", "🙊", "💀", "👽", "💩", "🔥", "✨", "🌟", "💫", "💥", "💢", "💦", "💧", "💤", "💨", "👂", "👀", "👃", "👅", "👄", "👍", "👎", "👌", "👊", "✊", "✌", "👋", "✋", "👐", "👆", "👇", "👉", "👈", "🙌", "🙏", "☝", "👏", "💪", "🚶", "🏃", "💃", "👫", "👪", "👬", "👭", "💏", "💑", "👯", "🙆", "🙅", "💁", "🙋", "💆", "💇", "💅", "👰", "🙎", "🙍", "🙇", "🎩", "👑", "👒", "👟", "👞", "👡", "👠", "👢", "👕", "👔", "👚", "👗", "🎽", "👖", "👘", "👙", "💼", "👜", "👝", "👛", "👓", "🎀", "🌂", "💄", "💛", "💙", "💜", "💚", "❤", "💔", "💗", "💓", "💕", "💖", "💞", "💘", "💌", "💋", "💍", "💎", "👤", "👥", "💬", "👣", "💭", "🐶", "🐺", "🐱", "🐭", "🐹", "🐰", "🐸", "🐯", "🐨", "🐻", "🐷", "🐽", "🐮", "🐗", "🐵", "🐒", "🐴", "🐑", "🐘", "🐼", "🐧", "🐦", "🐤", "🐥", "🐣", "🐔", "🐍", "🐢", "🐛", "🐝", "🐜", "🐞", "🐌", "🐙", "🐚", "🐠", "🐟", "🐬", "🐳", "🐋", "🐄", "🐏", "🐀", "🐃", "🐅", "🐇", "🐉", "🐎", "🐐", "🐓", "🐕", "🐖", "🐁", "🐂", "🐲", "🐡", "🐊", "🐫", "🐪", "🐆", "🐈", "🐩", "🐾", "💐", "🌸", "🌷", "🍀", "🌹", "🌻", "🌺", "🍁", "🍃", "🍂", "🌿", "🌾", "🍄", "🌵", "🌴", "🌲", "🌳", "🌰", "🌱", "🌼", "🌐", "🌞", "🌝", "🌚", "🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘", "🌜", "🌛", "🌙", "🌍", "🌎", "🌏", "🌋", "🌌", "🌠", "⭐", "☀", "⛅", "☁", "⚡", "☔", "❄", "⛄", "🌀", "🌁", "🌈", "🌊", "🎍", "💝", "🎎", "🎒", "🎓", "🎏", "🎆", "🎇", "🎐", "🎑", "🎃", "👻", "🎅", "🎄", "🎁", "🎋", "🎉", "🎊", "🎈", "🎌", "🔮", "🎥", "📷", "📹", "📼", "💿", "📀", "💽", "💾", "💻", "📱", "☎", "📞", "📟", "📠", "📡", "📺", "📻", "🔊", "🔉", "🔈", "🔇", "🔔", "🔕", "📢", "📣", "⏳", "⌛", "⏰", "⌚", "🔓", "🔒", "🔏", "🔐", "🔑", "🔎", "💡", "🔦", "🔆", "🔅", "🔌", "🔋", "🔍", "🛁", "🛀", "🚿", "🚽", "🔧", "🔩", "🔨", "🚪", "🚬", "💣", "🔫", "🔪", "💊", "💉", "💰", "💴", "💵", "💷", "💶", "💳", "💸", "📲", "📧", "📥", "📤", "✉", "📩", "📨", "📯", "📫", "📪", "📬", "📭", "📮", "📦", "📝", "📄", "📃", "📑", "📊", "📈", "📉", "📜", "📋", "📅", "📆", "📇", "📁", "📂", "✂", "📌", "📎", "📏", "📐", "📕", "📗", "📘", "📙", "📓", "📔", "📒", "📚", "📖", "🔖", "📛", "🔬", "🔭", "📰", "🎨", "🎬", "🎤", "🎧", "🎼", "🎵", "🎶", "🎹", "🎻", "🎺", "🎷", "🎸", "👾", "🎮", "🃏", "🎴", "🀄", "🎲", "🎯", "🏈", "🏀", "⚽", "⚾", "🎾", "🎱", "🏉", "🎳", "⛳", "🚵", "🚴", "🏁", "🏇", "🏆", "🎿", "🏂", "🏊", "🏄", "🎣", "☕", "🍵", "🍶", "🍼", "🍺", "🍻", "🍸", "🍹", "🍷", "🍴", "🍕", "🍔", "🍟", "🍗", "🍖", "🍝", "🍛", "🍤", "🍱", "🍣", "🍥", "🍙", "🍘", "🍚", "🍜", "🍲", "🍢", "🍡", "🍳", "🍞", "🍩", "🍮", "🍦", "🍨", "🍧", "🎂", "🍰", "🍪", "🍫", "🍬", "🍭", "🍯", "🍎", "🍏", "🍊", "🍋", "🍒", "🍇", "🍉", "🍓", "🍑", "🍈", "🍌", "🍐", "🍍", "🍠", "🍆", "🍅", "🌽", "🏠", "🏡", "🏫", "🏢", "🏣", "🏥", "🏦", "🏪", "🏩", "🏨", "💒", "⛪", "🏬", "🏤", "🌇", "🌆", "🏯", "🏰", "⛺", "🏭", "🗼", "🗾", "🗻", "🌄", "🌅", "🌃", "🗽", "🌉", "🎠", "🎡", "⛲", "🎢", "🚢", "⛵", "🚤", "🚣", "⚓", "🚀", "💺", "🚁", "🚂", "🚊", "🚉", "🚞", "🚆", "🚄", "🚅", "🚈", "🚇", "🚝", "🚋", "🚃", "🚎", "🚌", "🚍", "🚙", "🚘", "🚗", "🚕", "🚖", "🚛", "🚚", "🚨", "🚓", "🚔", "🚒", "🚑", "🚐", "🚲", "🚡", "🚟", "🚠", "🚜", "💈", "🚏", "🎫", "🚦", "🚥", "🚧", "🔰", "⛽", "🏮", "🎰", "♨", "🗿", "🎪", "🎭", "📍", "🚩"];
	let randomEmoji = function () {
		return emojiList[Math.floor(Math.random() * emojiList.length)];
	}
	return (randomEmoji() + randomEmoji() + randomEmoji());
}

async function randomPath() {
	const wordList = ["aahs", "abba", "abet", "abos", "abys", "acer", "acid", "acta", "adds", "adry", "aery", "afro", "agee", "agha", "agly", "ague", "ahoy", "aids", "aine", "airt", "ajar", "akee", "alan", "alay", "alco", "ales", "alga", "alky", "alme", "aloo", "alto", "amah", "ames", "amin", "ammo", "amyl", "ands", "anil", "anno", "anow", "anti", "aper", "apos", "apts", "arba", "arcs", "areg", "arfs", "aril", "arms", "arpa", "arty", "asar", "asks", "atma", "atop", "auks", "aunt", "avas", "avid", "awdl", "awfy", "awny", "axed", "axis", "ayes", "azan", "baas", "baby", "bade", "baft", "bahu", "bake", "ball", "bams", "bang", "bant", "bard", "barm", "base", "bast", "batt", "bawd", "baye", "beak", "beat", "beds", "beep", "bego", "bels", "bene", "bent", "berm", "beth", "bhai", "bias", "bide", "bier", "bigs", "bill", "bing", "biog", "birl", "bish", "bito", "blab", "blah", "blay", "blet", "blip", "blog", "blue", "boar", "bobs", "body", "bogs", "boil", "boks", "boll", "bomb", "bong", "book", "boor", "bora", "borm", "bosh", "bote", "bouk", "bowr", "boyg", "brad", "bran", "bray", "bren", "brie", "brin", "brod", "brow", "brux", "bubs", "budi", "bufo", "buik", "bull", "buna", "bunn", "bura", "burk", "burr", "busk", "bute", "byde", "byrl", "cabs", "cadi", "cage", "cain", "calk", "calp", "camo", "cang", "cany", "capi", "card", "carn", "cart", "cask", "cauf", "caup", "cawk", "ceca", "ceil", "cens", "cere", "cete", "cham", "chas", "chay", "chez", "chid", "chis", "choc", "chou", "chum", "cide", "cill", "cirl", "cits", "clag", "clat", "cleg", "clit", "clop", "cloy", "coat", "coca", "code", "coft", "coil", "coke", "cole", "coly", "comm", "cone", "conn", "cook", "coos", "copy", "cork", "cory", "cost", "cots", "cove", "cows", "coys", "crag", "craw", "crem", "crim", "crog", "crue", "cubs", "cuff", "cull", "cups", "curf", "curs", "cusp", "cwms", "cyst", "dabs", "dado", "daft", "dahs", "dali", "damn", "dank", "darb", "dark", "data", "daud", "dawd", "dawt", "deaf", "deaw", "deck", "deem", "dees", "defo", "degu", "deke", "dell", "deme", "deni", "dere", "derv", "deva", "dexy", "dhol", "dice", "didy", "dies", "digs", "dime", "ding", "dint", "dire", "disa", "diss", "ditt", "divi", "dixy", "doat", "doco", "doek", "doff", "dohs", "doll", "doms", "dong", "dool", "doos", "dopy", "dorm", "dort", "doss", "dots", "doum", "dout", "dowf", "dows", "doze", "drad", "drat", "dreg", "drib", "drub", "dsos", "duar", "duck", "dued", "duff", "duke", "duma", "dung", "duos", "dure", "dush", "dwam", "dyes", "dzos", "eard", "ease", "eats", "ebbs", "ecco", "ecod", "eddo", "edhs", "eely", "efts", "eggs", "egos", "eild", "eked", "elds", "ells", "elts", "emic", "emmy", "emyd", "enew", "enuf", "eorl", "epos", "erev", "eric", "eros", "eses", "esse", "etch", "etic", "eugh", "even", "evil", "ewes", "exec", "exon", "eyed", "eyne", "eyry", "face", "fads", "fahs", "fair", "falx", "fang", "fard", "faro", "fast", "faur", "fave", "faze", "feck", "feel", "feet", "feis", "fems", "fent", "fern", "fete", "feus", "fiat", "fido", "fife", "fiky", "film", "fine", "fins", "firm", "fish", "fitt", "flab", "flan", "flax", "flee", "fley", "flir", "floc", "flor", "flue", "foam", "foes", "foid", "folk", "font", "fops", "fore", "foss", "fous", "fozy", "frap", "fray", "frig", "froe", "frow", "fuds", "fugu", "fums", "funk", "furs", "fuss", "fuzz", "fyrd", "gadi", "gaes", "gags", "gait", "gale", "gamb", "gamy", "gant", "gaps", "gari", "gasp", "gats", "gaup", "gawd", "gean", "geds", "gees", "gels", "gene", "geos", "gert", "geum", "gibe", "gien", "gigs", "gilt", "ginn", "gird", "girr", "gite", "gjus", "glee", "gley", "glim", "glop", "glum", "gnaw", "goaf", "gobi", "gods", "goey", "gold", "gone", "good", "gool", "goos", "gorm", "goss", "govs", "gowl", "grad", "grav", "grew", "grig", "gris", "grot", "grue", "gubs", "guff", "gule", "guls", "gung", "gurl", "gush", "guys", "gyms", "gyri", "haaf", "hade", "haem", "haff", "haha", "hain", "haka", "half", "halt", "hang", "haps", "hark", "haro", "hask", "hate", "hauf", "hawk", "haze", "heap", "hech", "heft", "heir", "helm", "hemp", "hent", "herd", "hern", "hesp", "hets", "hick", "high", "hili", "hind", "hioi", "hish", "hits", "hoar", "hobs", "hoer", "hogs", "hoka", "hole", "hols", "home", "hone", "hood", "hoop", "hops", "horn", "host", "hour", "howf", "hoya", "hued", "huge", "huia", "hule", "humf", "hunh", "hups", "husk", "hwan", "hyes", "hymn", "hyte", "iced", "icky", "idem", "idol", "iggs", "ikon", "ilka", "imam", "imps", "ingo", "inky", "inti", "ired", "irks", "isle", "itas", "iwis", "jabs", "jaga", "jake", "jane", "jark", "jasp", "jauk", "jaxy", "jean", "jeel", "jeez", "jell", "jete", "jiao", "jiff", "jimp", "jinx", "jivy", "joco", "john", "jole", "jomo", "josh", "jouk", "joys", "judo", "jugs", "jump", "jure", "juts", "kaas", "kadi", "kago", "kaif", "kain", "kaks", "kame", "kang", "kapa", "karn", "kati", "kaws", "kbar", "keds", "keen", "kegs", "kelp", "keno", "keps", "kern", "keta", "kewl", "khat", "khud", "kief", "kifs", "kiln", "kina", "kink", "kipp", "kirs", "kite", "kiwi", "knap", "knit", "knub", "koap", "koel", "kois", "kolo", "kook", "kore", "koss", "kris", "kueh", "kuku", "kuri", "kutu", "kyar", "kyle", "kyte", "lack", "lads", "lahs", "lain", "laky", "lame", "land", "lant", "lare", "lars", "last", "lats", "lava", "lawn", "lazo", "leak", "leap", "lech", "leer", "legs", "leke", "lend", "lent", "lerp", "leud", "levy", "liar", "lich", "lied", "lies", "ligs", "lilt", "lime", "limy", "link", "lint", "lipe", "lire", "lisp", "lits", "loaf", "lobi", "loch", "lode", "logo", "loin", "loma", "loof", "loop", "lope", "lorn", "loss", "loth", "loud", "lous", "lown", "loys", "luck", "lues", "luit", "luma", "lune", "luny", "lush", "lutz", "lyam", "lyms", "lyre", "maas", "mack", "maes", "mags", "mail", "make", "mala", "malm", "mams", "mang", "many", "mard", "marl", "mary", "mask", "mate", "maty", "maut", "maws", "mays", "meal", "meds", "mees", "megs", "mell", "memo", "meng", "meou", "meri", "mese", "mete", "meve", "mezz", "mice", "mics", "miff", "mihi", "milf", "mils", "mind", "mink", "miny", "mirk", "miry", "mist", "mixt", "moai", "mobe", "mock", "mods", "mogs", "mojo", "mola", "mols", "momi", "monk", "mood", "moon", "moot", "mora", "mort", "moss", "moti", "moue", "mowa", "moya", "mozo", "muds", "muil", "mumm", "mung", "muon", "murl", "musk", "mute", "muzz", "myna", "naam", "nabs", "naff", "naik", "name", "nane", "naos", "narc", "nary", "nays", "neap", "neck", "neep", "neks", "neon", "nesh", "nets", "neve", "next", "nick", "nied", "niff", "nimb", "nips", "nite", "noah", "nodi", "nogg", "nole", "nome", "nong", "noon", "nork", "nosy", "noul", "nout", "nows", "nubs", "null", "nurl", "nyas", "oaks", "oast", "obas", "obis", "obos", "octa", "odds", "odor", "offs", "ogle", "ohms", "oink", "okeh", "olde", "oleo", "olla", "omen", "once", "only", "onus", "oohs", "oops", "ooze", "oped", "opts", "orbs", "ordo", "orfs", "orts", "oses", "ouch", "oulk", "oups", "outs", "oven", "ower", "owns", "oxen", "oxim", "paal", "pack", "pacy", "pahs", "pain", "pall", "paly", "pang", "pape", "pare", "pars", "pass", "pats", "paul", "pawk", "pays", "pean", "peba", "peds", "peen", "pegh", "peke", "pell", "pene", "pent", "pere", "pern", "peso", "pfft", "phis", "phos", "pian", "pick", "pies", "pike", "pili", "pimp", "pink", "pion", "pipi", "pirn", "piso", "pity", "plan", "plea", "plex", "plop", "plue", "poas", "poem", "pogy", "pole", "pols", "pomo", "pone", "pont", "pooh", "poor", "pops", "port", "poss", "pots", "pour", "poxy", "prao", "pree", "prey", "proa", "prog", "pros", "psis", "puce", "puer", "puha", "puke", "pule", "pulp", "puma", "pung", "puny", "pure", "purs", "putt", "pyat", "pyin", "pyro", "qins", "quai", "quey", "quip", "quop", "rach", "rads", "rage", "ragu", "raik", "rait", "raku", "rams", "rani", "raps", "rase", "rata", "rats", "ravs", "rays", "reak", "reap", "recs", "reds", "reel", "reft", "reif", "reke", "renk", "reos", "resh", "revs", "rhus", "riba", "rick", "riel", "rifs", "rile", "rims", "rine", "riot", "ript", "rite", "riva", "road", "robe", "rocs", "roes", "roke", "rolf", "roms", "ronz", "room", "root", "rort", "rosy", "rotl", "roul", "roux", "rube", "rucs", "rued", "ruga", "rule", "rums", "runs", "rusa", "rust", "ryas", "rynd", "sabe", "sade", "safe", "sago", "said", "sair", "sale", "salt", "sams", "sank", "sard", "sash", "saul", "sawn", "scab", "scan", "scog", "scry", "scum", "scye", "sear", "seco", "seek", "seep", "segs", "seir", "sele", "seme", "sene", "sept", "serk", "sesh", "sett", "sexy", "shah", "shaw", "shes", "shin", "shmo", "shoo", "shri", "shwa", "sice", "sida", "sies", "sijo", "sile", "silt", "sims", "sinh", "sips", "siss", "sits", "sjoe", "skaw", "skeo", "skew", "skio", "skol", "skyf", "slag", "slaw", "slee", "slim", "sloe", "slow", "slum", "smew", "smug", "snag", "sneb", "snig", "snod", "snub", "soap", "soca", "sods", "soho", "soke", "soli", "some", "song", "soom", "soph", "sord", "sort", "souk", "sour", "sowf", "sowp", "spae", "spar", "spay", "spek", "spie", "spin", "spot", "spug", "stab", "stat", "stem", "stew", "stir", "stot", "stum", "subs", "suds", "suet", "suid", "sulk", "sums", "sunk", "sups", "sure", "swab", "swan", "swee", "swiz", "swum", "syen", "sync", "syph", "tabu", "taco", "tael", "tahr", "tais", "taki", "talc", "tall", "tana", "tank", "tape", "tare", "tars", "tass", "tatt", "tava", "tawt", "tead", "tear", "tecs", "teek", "teer", "tegg", "teil", "tele", "teme", "tene", "terf", "tete", "text", "that", "then", "thin", "thon", "thud", "tiar", "tics", "tied", "tift", "tike", "till", "tina", "tink", "tipi", "tirl", "titi", "toad", "tocs", "toed", "toft", "togs", "toke", "tole", "tomb", "tone", "tony", "toon", "topi", "torc", "toro", "tory", "toss", "touk", "town", "toyo", "tram", "tree", "tret", "trie", "trio", "tron", "troy", "tryp", "tuba", "tufa", "tuis", "tuna", "tuns", "turk", "tusk", "twae", "twee", "twos", "tyer", "tyke", "type", "tyre", "udal", "ufos", "ulan", "ulus", "umph", "umus", "unce", "undo", "unto", "upgo", "urao", "urdy", "uric", "urus", "uses", "utus", "vacs", "vags", "vale", "vang", "vare", "vase", "vaus", "veal", "vega", "vein", "vell", "vera", "vert", "vets", "vias", "vide", "vies", "vild", "vina", "vint", "virl", "vite", "vizy", "voes", "vole", "vors", "vrot", "vugh", "waac", "wade", "wady", "wage", "wail", "wait", "wald", "wall", "wane", "wany", "ward", "warn", "wary", "wast", "wauk", "wavy", "waws", "weal", "weds", "weem", "wees", "weil", "welk", "wemb", "wens", "wero", "wets", "wham", "when", "whid", "whio", "whiz", "whot", "wice", "wiel", "wild", "wilt", "wine", "wino", "wire", "wisp", "with", "wock", "woke", "womb", "wood", "woos", "wore", "wort", "wowf", "writ", "wuss", "wynd", "xray", "yack", "yags", "yale", "yapp", "yark", "yaud", "yawp", "ybet", "year", "yede", "yelk", "yelt", "yerk", "yett", "ygoe", "yins", "yirk", "ylke", "yock", "yoga", "yoks", "yond", "yoop", "youk", "yowl", "yuca", "yuga", "yuks", "yunx", "yuzu", "zany", "zati", "zeds", "zels", "zest", "ziff", "zimb", "zins", "zits", "zoea", "zone", "zoos", "zulu", "zyme"];
	let randomWord = function () {
		return wordList[Math.floor(Math.random() * wordList.length)];
	}
	return (randomWord() + "-" + randomWord());
}

async function verifyUrl(url) {
	const regex = new RegExp("^(?:(?:(?:https?):)\\/\\/)(?:\\S+(?::\\S*)?@)?(?:(?!(?:10|127)(?:\\.\\d{1,3}){3})(?!(?:169\\.254|192\\.168)(?:\\.\\d{1,3}){2})(?!172\\.(?:1[6-9]|2\\d|3[0-1])(?:\\.\\d{1,3}){2})(?:[1-9]\\d?|1\\d\\d|2[01]\\d|22[0-3])(?:\\.(?:1?\\d{1,2}|2[0-4]\\d|25[0-5])){2}(?:\\.(?:[1-9]\\d?|1\\d\\d|2[0-4]\\d|25[0-4]))|\\[(((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:){6,6}[0-9a-fA-F]{1,4}|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:){0,6}:|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:){0,5}:[0-9a-fA-F]{1,4}|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:){0,4}(:[0-9a-fA-F]{1,4}){1,2}|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:){0,3}(:[0-9a-fA-F]{1,4}){1,3}|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:){0,2}(:[0-9a-fA-F]{1,4}){1,4}|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)([0-9a-fA-F]{1,4}:)?(:[0-9a-fA-F]{1,4}){1,5}|((([0-9a-eA-E][0-9a-fA-F]{0,3})|([fF]([0-9a-cfA-CF][0-9a-fA-F]{0,2})?)|([fF][eE]([0-7c-fC-F][0-9a-fA-F]?)?)):)((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]).){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]).){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\\]|(?:xn--[a-z0-9\\-]{1,59}|(?:(?:[a-z\\u00a1-\\uffff0-9]-*){0,62}[a-z\\u00a1-\\uffff0-9]{1,63}))(?:\\.(?:xn--[a-z0-9\\-]{1,59}|(?:[a-z\\u00a1-\\uffff0-9]-*){0,62}[a-z\\u00a1-\\uffff0-9]{1,63}))*(?:\\.(?:xn--[a-z0-9\\-]{1,59}|(?:[a-z\\u00a1-\\uffff]{2,63})))\\.?)(?::\\d{2,5})?(?:[/?#]\\S*)?$", "i")
	return regex.test(url);
}
