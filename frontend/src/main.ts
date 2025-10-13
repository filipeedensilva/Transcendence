import './index.css'

const app = document.getElementById('app') as HTMLDivElement

app.innerHTML = `
  <main class="min-h-screen grid place-items-center p-8">
    <div class="text-center space-y-4">
      <h1 class="text-3xl font-bold">Transcendence — Vanilla TS + Tailwind ✅</h1>
      <p class="opacity-80">Served via Nginx (HTTPS), hot-reloading with Vite.</p>
      <button id="btn" class="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800 transition">
        Clicks: <span id="count">0</span>
      </button>
    </div>
  </main>
`

let n = 0
document.getElementById('btn')!.addEventListener('click', () => {
  n++
  document.getElementById('count')!.textContent = String(n)
})

// Optional HMR accept (harmless if not used)
if ((import.meta as any).hot) {
  (import.meta as any).hot.accept(() => console.log('HMR update'))
}
