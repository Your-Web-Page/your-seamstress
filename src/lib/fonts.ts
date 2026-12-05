/**
 * The four faces every layout paints with, loaded once.
 *
 * `next/font` serves each file from this origin and preloads it with the
 * document; `block` keeps a fallback face off the screen while the file
 * arrives (invisible text for at most the 3s block, normally a frame).
 * `globals.css` names these families directly so no local fallback is ever in
 * the stack — keep those names in step with the families here.
 *
 * `fontVariables` is the only reference to these loaders: it is what keeps each
 * face's CSS in the build, so a layout must always apply it to `<html>`.
 */
import { Alex_Brush, Archivo, Gelasio, JetBrains_Mono } from 'next/font/google';

const archivo = Archivo({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-archivo',
  display: 'block',
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains',
  display: 'block',
  // It paints the header and every label, so it is preloaded with the rest:
  // a late arrival used to leave the oversized fallback on screen.
  preload: true,
});

// The wordmark's script face, also used for the home-page hero and email logo.
const alexBrush = Alex_Brush({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-alex-brush',
  display: 'block',
  preload: true,
});

// Headings used to resolve to a local serif stack, so each device drew them
// with a different font. Gelasio is Georgia-compatible, so the headings keep
// their current width while the file ships from the server like the rest.
const gelasio = Gelasio({
  subsets: ['latin'],
  weight: 'variable',
  style: ['normal', 'italic'],
  variable: '--font-gelasio',
  display: 'block',
  preload: true,
});

/** The font variables every layout puts on `<html>`. */
export const fontVariables = `${archivo.variable} ${jetbrainsMono.variable} ${alexBrush.variable} ${gelasio.variable}`;
