import {
  defaultOptionsState,
  downloadCsv,
  renderOptionsPanel,
  renderResults,
  runGenerate,
  type OptionsState,
} from "./app";

export function renderApp(root: HTMLElement): void {
  let state = defaultOptionsState();
  let results: Awaited<ReturnType<typeof runGenerate>>["results"] = [];
  let copiedIndex: number | null = null;
  let generating = false;
  let drawerOpen = false;

  root.innerHTML = `
    <div class="app-shell">
      <header class="site-header">
        <a href="/" class="brand">
          <span class="brand-icon" aria-hidden="true">🔐</span>
          Security Tools
        </a>
        <span class="trust-badge">Runs in your browser · Nothing uploaded</span>
      </header>

      <main class="app-main">
        <section class="hero">
          <h1>Passphrases you&apos;ll actually remember</h1>
          <p>
            Create strong, readable passwords in one click. Everything stays on your device — we
            never see what you generate.
          </p>
        </section>

        <button type="button" class="mobile-options-btn" id="open-options">
          ⚙️ Customize options
        </button>

        <div class="workspace">
          <aside class="options-sidebar card" id="sidebar-options">
            <h2 class="card-title">Options</h2>
            <div id="sidebar-options-inner"></div>
          </aside>

          <section class="generator-panel">
            <div class="card">
              <div class="privacy-note">
                <span class="privacy-note-icon" aria-hidden="true">🛡️</span>
                <span>
                  Generated locally with Web Crypto. No passphrases are sent to our servers.
                </span>
              </div>

              <div id="error" class="alert" hidden role="alert"></div>

              <button type="button" class="generate-btn" id="generate">
                ✨ Generate passphrases
              </button>
            </div>

            <div class="card" id="results-card">
              <h2 class="card-title">Your passphrases</h2>
              <div id="results"></div>
            </div>
          </section>
        </div>
      </main>

      <div class="options-drawer" id="options-drawer" hidden>
        <button type="button" class="drawer-backdrop" id="close-drawer" aria-label="Close options"></button>
        <div class="drawer-panel" role="dialog" aria-label="Generator options">
          <div class="drawer-header">
            <h2>Options</h2>
            <button type="button" class="drawer-close" id="close-drawer-btn" aria-label="Close">×</button>
          </div>
          <div id="drawer-options-inner"></div>
        </div>
      </div>

      <footer class="site-footer">
        <nav class="footer-links" aria-label="Legal">
          <a href="/privacy.html">Privacy</a>
          <a href="/terms.html">Terms</a>
        </nav>
        <p>© ${new Date().getFullYear()} Security Tools</p>
      </footer>
    </div>
  `;

  const sidebarInner = root.querySelector("#sidebar-options-inner") as HTMLElement;
  const drawerInner = root.querySelector("#drawer-options-inner") as HTMLElement;
  const resultsEl = root.querySelector("#results") as HTMLElement;
  const errorEl = root.querySelector("#error") as HTMLDivElement;
  const generateBtn = root.querySelector("#generate") as HTMLButtonElement;
  const drawer = root.querySelector("#options-drawer") as HTMLElement;

  const applyState = (next: OptionsState) => {
    state = next;
    renderOptionsPanel(sidebarInner, state, applyState);
    renderOptionsPanel(drawerInner, state, applyState);
  };

  const syncResults = () => {
    renderResults(
      resultsEl,
      results,
      async (text, index) => {
        try {
          await navigator.clipboard.writeText(text);
          copiedIndex = index;
          syncResults();
          window.setTimeout(() => {
            copiedIndex = null;
            syncResults();
          }, 2000);
        } catch {
          showError("Could not copy to clipboard.");
        }
      },
      () => downloadCsv(results),
      copiedIndex,
    );
  };

  const showError = (msg: string | null) => {
    if (!msg) {
      errorEl.hidden = true;
      errorEl.textContent = "";
      return;
    }
    errorEl.hidden = false;
    errorEl.textContent = msg;
  };

  const openDrawer = () => {
    drawerOpen = true;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeDrawer = () => {
    drawerOpen = false;
    drawer.hidden = true;
    document.body.style.overflow = "";
  };

  root.querySelector("#open-options")?.addEventListener("click", openDrawer);
  root.querySelector("#close-drawer")?.addEventListener("click", closeDrawer);
  root.querySelector("#close-drawer-btn")?.addEventListener("click", closeDrawer);

  generateBtn.addEventListener("click", async () => {
    if (generating) return;
    generating = true;
    generateBtn.disabled = true;
    generateBtn.textContent = "Generating…";
    showError(null);
    if (drawerOpen) closeDrawer();

    const out = await runGenerate(state);
    results = out.results;
    showError(out.error);
    syncResults();

    generating = false;
    generateBtn.disabled = false;
    generateBtn.textContent = "✨ Generate passphrases";
  });

  applyState(state);
  syncResults();
}
