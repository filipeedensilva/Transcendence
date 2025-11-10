import { initGame } from "@/pages/game/init";
import { attachKeyboard } from "@/pages/game/keyboard_events";
import { startMainLoop } from "@/pages/game/main";
import { initObjects } from "@/pages/game/objects"

export function GamePageView(): HTMLElement {
  const page = document.createElement("div");
  page.className = "space-y-6";

  // Storage Room Showdown on top center of page
  const top = document.createElement("div");
  top.className = "flex items-center justify-center";
  top.innerHTML = `
    <span class="font-logo brand-text text-2xl">Storage Room Showdown</span>
  `;
  page.appendChild(top);

  // Section where the game will show up
  const card = document.createElement("div");
  card.className = "card";
  page.appendChild(card);

  // --- Centered black area with a responsive canvas ---
  const frame = document.createElement("div");
  frame.className = "flex items-center justify-center bg-black rounded-xl";
  card.appendChild(frame);

  const canvas = document.createElement("canvas");
  canvas.className = "w-full h-full aspect-video rounded-md border border-white/20";
  canvas.style.minWidth = "320px"
  canvas.style.minHeight = "180px"
  canvas.style.maxWidth = "80vw"
  canvas.style.maxHeight = "80vh"
  frame.appendChild(canvas);

  // --- HiDPI + responsive sizing ---
  function resizeCanvas() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1)); // cap at 2 to save GPU
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(320, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
  }
  resizeCanvas();
  const onResize = () => resizeCanvas();
  window.addEventListener("resize", onResize);

  // --- Initialize your game on THIS canvas ---
  requestAnimationFrame(() => {
    const state = initGame(canvas);
  
    // --- Input ---
    const detachKeyboard = attachKeyboard();
  
    // --- Main loop ---
    initObjects();
    const stop = startMainLoop();
  
    // Store cleanup in page
    (page as any).__destroy = () => {
      try { stop?.(); } catch {}
      try { detachKeyboard?.(); } catch {}
      window.removeEventListener("resize", onResize);
    };
  });

  return page;
}
