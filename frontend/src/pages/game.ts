import { initGame, engine } from "@/pages/game/init";
import { attachKeyboard } from "@/pages/game/keyboard_events";
import { startMainLoop } from "@/pages/game/main";
import { initObjects } from "@/pages/game/objects"
import { BrandBox, wireBrandNavigation } from '@/ui/brand'
import { gameReset, parseMessage } from "./game/handleServerMessages";

// Define what this page needs to work
export type GamePageProps = {
  user: any; // Or specific User type
  lobbyId: string | undefined;
}

let leftScore: HTMLElement;
let rightScore: HTMLElement;

// Accept props argument
export function GamePageView(props: GamePageProps): HTMLElement {
  const page = document.createElement("div");
  page.className = "relative flex flex-col items-center justify-center";
  page.dataset.viewRoot = '1';

  let destroy: (() => void) | null = null;
  (page as any).__destroy = () => {
    if (destroy) {
      destroy();
      destroy = null;
    }
  };

  // Fallback to 'default' if no lobbyId provided
  const activeLobbyId = props.lobbyId || 'default';

  const brand = BrandBox({ subtitle: `Lobby: ${activeLobbyId}` });
  wireBrandNavigation(brand, 'game');
  page.appendChild(brand);

  const gameElements = document.createElement("div");
  gameElements.className = "flex items-center justify-around"

  // Left card
  const leftCard = document.createElement('div')
  leftCard.className = 'w-[10vw] h-[50vh] p-6 space-y-5 m-[5vh]'
  const leftScore = document.createElement("div");
  leftScore.className = "font-logo text-[10vh] flex justify-center"
  leftScore.textContent = "0";
  leftCard.appendChild(leftScore);
  gameElements.appendChild(leftCard);

  // Canvas
  const canvas = document.createElement("canvas");
  canvas.className = "h-full max-w-[50vw] max-h-[60vh] aspect-video rounded-xl m-[5vh]";
  gameElements.appendChild(canvas);

  // Right card
  const rightCard = document.createElement('div')
  rightCard.className = 'w-[10vw] h-[50vh] p-6 space-y-5 m-[5vh]'
  const rightScore = document.createElement("div");
  rightScore.className = "font-logo text-[10vh] flex justify-center"
  rightScore.textContent = "0";
  rightCard.appendChild(rightScore);
  gameElements.appendChild(rightCard);


  page.appendChild(gameElements);

  //Chat card
  const chatCard = document.createElement('div')
  chatCard.className = 'card h-[20vh] w-[90vw]'
  chatCard.textContent = ""
  page.appendChild(chatCard);


  // Veil (covers everything until first frame)
  const veil = document.createElement("div");
  veil.className = "pointer-events-none absolute inset-0 bg-black/80 backdrop-blur-sm grid place-items-center opacity-100 transition-opacity duration-300";
  veil.textContent = "Loading game...";
  page.appendChild(veil);

  // --- HiDPI + responsive sizing ---
  function resizeCanvas() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1)); // cap at 2 to save GPU
    const rect = canvas.getBoundingClientRect();
    // If rects are 0 (not yet laid out), fall back to computed style
    const width = rect.width || canvas.clientWidth || 800;
    const height = rect.height || (width * 9) / 16; // keep aspect-video guess
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    engine?.resize();
  }

  // Helper: wait for first frame (best if startMainLoop exposes a promise)
  function waitForFirstFrame(firstFramePromise?: Promise<void>) {
    if (firstFramePromise) return firstFramePromise;
    // Fallback: two RAFs tends to align with first visible draw even with async init
    return new Promise<void>(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
  }

  // --- Boot sequence ---
  requestAnimationFrame(async () => {
    resizeCanvas();

    // Init game state - Pass the lobbyId!
    const state = initGame(canvas, activeLobbyId);

    // Inputs
    const detachKeyboard = attachKeyboard();

    const onGameUpdate = (e: Event) => {
      // Pass the raw string (or parsed object if you prefer) to your handler
      parseMessage((e as CustomEvent).detail);
    };

    window.addEventListener('game-update', onGameUpdate);

    const onGameReset = () => {
      gameReset(true);
    };

    window.addEventListener('game-reset', onGameReset);

    const onGameStopResetting = () => {
      gameReset(false);
    };

    window.addEventListener('game-stop-resetting', onGameStopResetting);

    // Main loop (prefer exposing { stop, firstFrame } from your loop)
    const ret = startMainLoop(leftScore, rightScore);
    const stop = typeof ret === "function" ? ret : ret?.stop;
    const firstFrame = (ret as any)?.firstFrame as Promise<void> | undefined;

    // Observe canvas resize
    const observer = new ResizeObserver(() => resizeCanvas());
    observer.observe(canvas);
    // Also listen for DPR changes (zoom/monitor moves)
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    const dprListener = () => resizeCanvas();
    mq.addEventListener?.("change", dprListener);

    // Reveal only after the first frame lands
    await waitForFirstFrame(firstFrame);
    veil.style.opacity = "0";
    // remove the veil after fade-out
    setTimeout(() => veil.remove(), 320);

    // Cleanup
    destroy = () => {
      try { stop?.(); } catch { }
      try { detachKeyboard?.(); } catch { }
      try { observer.disconnect(); } catch { }
      try { mq.removeEventListener?.("change", dprListener); } catch { }

      window.removeEventListener('game-update', onGameUpdate);
      window.removeEventListener('game-reset', onGameReset);
      window.removeEventListener('game-stop-resetting', onGameStopResetting);
    };
  });

  // Auto-clean if removed from DOM (e.g., navigation without explicit destroy call)
  const cleanupObserver = new MutationObserver(() => {
    if (!document.body.contains(page)) {
      (page as any).__destroy?.();
      cleanupObserver.disconnect();
    }
  });
  cleanupObserver.observe(document.body, { childList: true, subtree: true });

  return page;
}
