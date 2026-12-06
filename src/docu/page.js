// Headless render page for documentary films (same contract as src/render-page).
import { DocuPlayer } from './player.js';
import { FILMS } from './films.js';

let player = null;

window.__studio = {
  ready: true,
  load(spec, width, height) {
    const film = FILMS[spec.film];
    if (!film) throw new Error('Unknown film ' + spec.film);
    const canvas = document.getElementById('c');
    canvas.width = width; canvas.height = height;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    player = new DocuPlayer(canvas, film, { width, height, theme: spec.theme });
    return { ok: true, shots: film.shots.length, duration: film.duration, list: film.shots.map((s) => [s.start, s.end, s.tag || '']) };
  },
  frame(t, quality = 0.92) {
    player.renderFrame(t);
    return player.renderer.domElement.toDataURL('image/jpeg', quality);
  },
  draw(t) { player.renderFrame(t); return true; },
};
