import {
  DEFAULT_PASSGEN_OPTIONS,
  PASSGEN_LANGUAGES,
  type GeneratedPassphrase,
  type PassgenLanguage,
  type PassgenOptions,
} from "../lib/passgen/types";
import { generatePassphrases } from "../lib/passgen/generate";
import { strengthTone } from "../lib/passgen/strength";
import {
  MAX_CUSTOM_NUMBER_LENGTH,
  MAX_CUSTOM_WORD_LENGTH,
  SPECIAL_CHARS,
} from "../lib/passgen/generate";

export type OptionsState = {
  opts: PassgenOptions;
  batchSize: number;
};

export function defaultOptionsState(): OptionsState {
  return {
    opts: { ...DEFAULT_PASSGEN_OPTIONS },
    batchSize: 3,
  };
}

export function renderOptionsPanel(
  container: HTMLElement,
  state: OptionsState,
  onChange: (next: OptionsState) => void,
): void {
  const { opts, batchSize } = state;
  const defaultWords = opts.enforceComplexity ? 2 : opts.includeSpaces ? 3 : 4;

  const langOptions = (Object.entries(PASSGEN_LANGUAGES) as [PassgenLanguage, string][])
    .map(
      ([code, label]) =>
        `<option value="${code}" ${opts.lang === code ? "selected" : ""}>${label}</option>`,
    )
    .join("");

  container.innerHTML = `
    <div class="options-panel">
      <div class="field">
        <label for="lang">Language</label>
        <select id="lang" aria-label="Word list language">${langOptions}</select>
      </div>

      <div class="toggle-row">
        <span>Strong password mode</span>
        <label class="toggle">
          <input type="checkbox" id="enforce-complexity" ${opts.enforceComplexity ? "checked" : ""} />
          <span class="toggle-slider"></span>
        </label>
      </div>

      <div id="simple-toggles" ${opts.enforceComplexity ? 'style="display:none"' : ""}>
        ${toggleRow("Include number", "include-number", opts.includeNumber)}
        ${toggleRow("Include symbol", "include-special", opts.includeSpecial)}
        ${toggleRow("Use spaces", "include-spaces", opts.includeSpaces)}
      </div>

      <div class="field range-field">
        <label for="word-count">Words per passphrase <span class="range-value" id="word-count-label">${opts.words}</span></label>
        <input type="range" id="word-count" min="2" max="8" value="${opts.words}" />
      </div>

      <div class="field">
        <label for="batch-size">How many?</label>
        <input type="number" id="batch-size" min="1" max="20" value="${batchSize}" />
      </div>

      <details class="advanced" id="advanced-panel" ${opts.enforceComplexity ? 'style="display:none"' : ""}>
        <summary>More options</summary>
        <div class="advanced-body">
          <div class="field">
            <label for="custom-word">Custom word (optional)</label>
            <input type="text" id="custom-word" maxlength="${MAX_CUSTOM_WORD_LENGTH}" value="${opts.customWord ?? ""}" placeholder="e.g. coffee" />
          </div>
          <div id="number-advanced" ${!opts.includeNumber ? 'style="display:none"' : ""}>
            <p class="range-value">Number</p>
            <div class="radio-group">
              <label><input type="radio" name="number-mode" value="Random" ${opts.numberMode === "Random" ? "checked" : ""} /> Random</label>
              <label><input type="radio" name="number-mode" value="Custom" ${opts.numberMode === "Custom" ? "checked" : ""} /> Custom</label>
            </div>
            <div class="field" id="custom-number-field" ${opts.numberMode !== "Custom" ? 'style="display:none"' : ""}>
              <input type="text" id="custom-number" maxlength="${MAX_CUSTOM_NUMBER_LENGTH}" value="${opts.customNumber ?? ""}" inputmode="numeric" placeholder="e.g. 42" />
            </div>
          </div>
          <div id="special-advanced" ${!opts.includeSpecial ? 'style="display:none"' : ""}>
            <p class="range-value">Symbol</p>
            <div class="radio-group">
              <label><input type="radio" name="special-mode" value="Random" ${opts.specialMode === "Random" ? "checked" : ""} /> Random</label>
              <label><input type="radio" name="special-mode" value="Custom" ${opts.specialMode === "Custom" ? "checked" : ""} /> Custom</label>
            </div>
            <div class="field" id="custom-special-field" ${opts.specialMode !== "Custom" ? 'style="display:none"' : ""}>
              <input type="text" id="custom-special" maxlength="1" value="${opts.customSpecial ?? ""}" placeholder="${SPECIAL_CHARS[0]}" />
            </div>
          </div>
        </div>
      </details>
    </div>
  `;

  const patchOpts = (partial: Partial<PassgenOptions>) => {
    const nextOpts = { ...state.opts, ...partial };
    if (partial.enforceComplexity === true) {
      nextOpts.words = Math.min(nextOpts.words, 4);
    }
    onChange({ ...state, opts: nextOpts });
  };

  container.querySelector("#lang")?.addEventListener("change", (e) => {
    patchOpts({ lang: (e.target as HTMLSelectElement).value as PassgenLanguage });
  });

  container.querySelector("#enforce-complexity")?.addEventListener("change", (e) => {
    const enforceComplexity = (e.target as HTMLInputElement).checked;
    patchOpts({
      enforceComplexity,
      words: enforceComplexity ? 2 : defaultWords,
    });
  });

  bindToggle(container, "#include-number", (v) => patchOpts({ includeNumber: v }));
  bindToggle(container, "#include-special", (v) => patchOpts({ includeSpecial: v }));
  bindToggle(container, "#include-spaces", (v) => patchOpts({ includeSpaces: v }));

  container.querySelector("#word-count")?.addEventListener("input", (e) => {
    const words = Number((e.target as HTMLInputElement).value);
    container.querySelector("#word-count-label")!.textContent = String(words);
    patchOpts({ words });
  });

  container.querySelector("#batch-size")?.addEventListener("change", (e) => {
    const n = Math.min(20, Math.max(1, Number((e.target as HTMLInputElement).value) || 1));
    onChange({ ...state, batchSize: n });
  });

  container.querySelector("#custom-word")?.addEventListener("input", (e) => {
    const v = (e.target as HTMLInputElement).value.trim();
    patchOpts({ customWord: v || null });
  });

  container.querySelectorAll('input[name="number-mode"]').forEach((el) => {
    el.addEventListener("change", () => {
      const mode = (container.querySelector('input[name="number-mode"]:checked') as HTMLInputElement)
        ?.value as "Random" | "Custom";
      patchOpts({ numberMode: mode });
    });
  });

  container.querySelector("#custom-number")?.addEventListener("input", (e) => {
    patchOpts({ customNumber: (e.target as HTMLInputElement).value || null });
  });

  container.querySelectorAll('input[name="special-mode"]').forEach((el) => {
    el.addEventListener("change", () => {
      const mode = (container.querySelector('input[name="special-mode"]:checked') as HTMLInputElement)
        ?.value as "Random" | "Custom";
      patchOpts({ specialMode: mode });
    });
  });

  container.querySelector("#custom-special")?.addEventListener("input", (e) => {
    patchOpts({ customSpecial: (e.target as HTMLInputElement).value || null });
  });
}

function toggleRow(label: string, id: string, checked: boolean): string {
  return `
    <div class="toggle-row">
      <span>${label}</span>
      <label class="toggle">
        <input type="checkbox" id="${id}" ${checked ? "checked" : ""} />
        <span class="toggle-slider"></span>
      </label>
    </div>
  `;
}

function bindToggle(
  root: HTMLElement,
  selector: string,
  fn: (checked: boolean) => void,
): void {
  root.querySelector(selector)?.addEventListener("change", (e) => {
    fn((e.target as HTMLInputElement).checked);
  });
}

export function renderResults(
  container: HTMLElement,
  results: GeneratedPassphrase[],
  onCopy: (text: string, index: number) => void,
  onDownload: () => void,
  copiedIndex: number | null,
): void {
  if (!results.length) {
    container.innerHTML = `
      <div class="results-empty">
        <div class="results-empty-icon">✨</div>
        <p>Tap <strong>Generate</strong> to create your first passphrase.</p>
      </div>
    `;
    return;
  }

  const items = results
    .map((item, index) => {
      const tone = strengthTone(item.entropyBits);
      const barWidth = Math.min(100, Math.round(item.entropyBits * 1.5));
      return `
        <li class="result-item">
          <div class="result-top">
            <span class="result-label">Passphrase ${index + 1}</span>
            <span class="strength-pill strength-pill--${tone}">${item.strengthLabel}</span>
          </div>
          <div class="result-passphrase">
            <code class="result-text">${escapeHtml(item.text)}</code>
            <button type="button" class="copy-btn ${copiedIndex === index ? "copied" : ""}" data-copy="${index}">
              ${copiedIndex === index ? "Copied!" : "Copy"}
            </button>
          </div>
          <div class="strength-bar" aria-hidden="true">
            <div class="strength-bar-fill strength-bar-fill--${tone}" style="width:${barWidth}%"></div>
          </div>
        </li>
      `;
    })
    .join("");

  container.innerHTML = `
    <ul class="results-list">${items}</ul>
    <div class="results-actions">
      <button type="button" class="secondary-btn" id="download-csv">Download as CSV</button>
    </div>
  `;

  container.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number((btn as HTMLElement).dataset.copy);
      onCopy(results[idx]!.text, idx);
    });
  });

  container.querySelector("#download-csv")?.addEventListener("click", onDownload);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function runGenerate(
  state: OptionsState,
): Promise<{ results: GeneratedPassphrase[]; error: string | null }> {
  try {
    const results = await generatePassphrases(state.opts, state.batchSize);
    return { results, error: null };
  } catch (e) {
    return {
      results: [],
      error: e instanceof Error ? e.message : "Could not generate passphrases.",
    };
  }
}

export function downloadCsv(results: GeneratedPassphrase[]): void {
  const blob = new Blob([results.map((r) => r.text).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "passphrases.csv";
  a.click();
  URL.revokeObjectURL(url);
}
