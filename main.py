# ────────────────────────────── main.py ──────────────────────────────
from __future__ import annotations

import math, logging, secrets, base64, unidecode
from dataclasses import dataclass
from typing import Dict, List
import typer
from wordfreq import top_n_list

# ── GLOBAL BRAND/THEME CONFIG ─────────────────────────────────────────
@dataclass(slots=True, frozen=True)
class UIConfig:
    show_background: bool = False                    
    show_logo:       bool = False                    
    theme:           str  = "dark"                  
    background_img:  str  = "assets/background.jpg" 
    logo_img:        str  = "assets/SyneaterLogo.png"  
    copyright:       str  = "© 2025 Security Tools"

CONFIG = UIConfig() 

# ── ORIGINAL LIBRARY / CLI CODE (unchanged) ───────────────────────────
LANGUAGES = {  # …
    "en": "English", "af": "Afrikaans", "es": "Spanish", "de": "German",
    "fr": "French", "it": "Italian", "pt": "Portuguese", "nl": "Dutch",
    "sv": "Swedish",
}

try:
    from zxcvbn import password_strength as _zx
    def _analyse(pwd: str) -> Dict:     return _zx(pwd)
    def _entropy(info: Dict) -> float:  return info.get("entropy", info["guesses_log10"] * math.log2(10))
except (ImportError, AttributeError):
    from zxcvbn import zxcvbn as _zx
    def _analyse(pwd: str) -> Dict:     return _zx(pwd)
    def _entropy(info: Dict) -> float:  return info["guesses_log10"] * math.log2(10)

SPECIAL_CHARS = "!@#$%^&*()"
_WORDLIST_CACHE: Dict[str, List[str]] = {}
_rng = secrets.SystemRandom()
MAX_LENGTH = 72
MAX_CUSTOM_WORD_LENGTH = 15
MAX_CUSTOM_NUMBER_LENGTH = 4

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def _get_wordlist(lang: str, n: int = 5000) -> List[str]:
    if lang in _WORDLIST_CACHE:
        return _WORDLIST_CACHE[lang]
    words = [unidecode.unidecode(w).lower() for w in top_n_list(lang, n)]
    words = [w for w in words if w.isascii() and w.isalpha()]
    _WORDLIST_CACHE[lang] = words
    logger.debug(f"Generating new wordlist for: {lang}")
    return words

def _secure_choice(seq):         return _rng.choice(seq)
def _valid_number(token):        return token.strip() if token and token.strip().isdigit() else None
def _valid_special(token):       return token.strip() if token and token.strip() in SPECIAL_CHARS else None

@dataclass(slots=True)
class PassphraseOptions:
    words: int = 4;  lang: str = "en"
    include_number: bool = True;      number_mode: str = "Random";  custom_number: str | None = None
    include_special: bool = True;     special_mode: str = "Random"; custom_special: str | None = None
    include_spaces: bool = True;      custom_word: str | None = None
    enforce_complexity: bool = True
    def delimiter(self) -> str: return " " if self.include_spaces else ""

def generate_passphrase(opts: PassphraseOptions) -> str:
    wordlist = _get_wordlist(opts.lang)
    parts = (_rng.sample(wordlist, opts.words) if opts.words <= len(wordlist)
             else [_secure_choice(wordlist) for _ in range(opts.words)])
    if opts.custom_word:
        custom = opts.custom_word.strip()[:MAX_CUSTOM_WORD_LENGTH]
        parts[_rng.randrange(len(parts))] = custom
    parts[_rng.randrange(len(parts))] = parts[_rng.randrange(len(parts))].capitalize()

    def _insert_random(token: str): parts.insert(_rng.randrange(len(parts)+1), token)

    if opts.include_number or opts.enforce_complexity:
        if opts.number_mode == "Custom" and (num := _valid_number(opts.custom_number)):
            number = num
        else:
            dlen = _rng.choice([1,2,3,4]); number = str(_rng.randrange(10**(dlen-1), 10**dlen))
        _insert_random(number)

    if opts.include_special or opts.enforce_complexity:
        sp = _valid_special(opts.custom_special) if opts.special_mode=="Custom" else None
        _insert_random(sp or _secure_choice(SPECIAL_CHARS))

    candidate = opts.delimiter().join(parts)
    if not opts.include_spaces:
        t = candidate.split(); _rng.shuffle(t); candidate = "".join(t)
    if len(candidate) > MAX_LENGTH:
        raise ValueError(f"Generated passphrase exceeds {MAX_LENGTH} chars")
    if opts.enforce_complexity and not meets_complexity(candidate):
        return generate_passphrase(opts)
    return candidate

def meets_complexity(pwd: str) -> bool:
    info = _analyse(pwd)
    return info["guesses_log10"] >= 8 and len(pwd) >= 15

app = typer.Typer(add_help_option=True, help="Generate entropy‑based passphrases from the terminal.")

@app.command("new", help="Print one or more passphrases to stdout.")
def new(words:int=typer.Option(4,"--words",min=2,max=8),
        count:int=typer.Option(1,"--count",min=1,max=50),
        lang:str=typer.Option("en","--lang"),
        number:str=typer.Option(None,"--number"),
        special:str=typer.Option(None,"--special"),
        debug:bool=typer.Option(False,"--debug")):
    if debug: logger.setLevel(logging.DEBUG); logging.getLogger().setLevel(logging.DEBUG)
    opts = PassphraseOptions(words=words, lang=lang,
                             include_number=True, number_mode="Custom" if number else "Random", custom_number=number,
                             include_special=True, special_mode="Custom" if special else "Random", custom_special=special)
    for _ in range(count):
        try: typer.echo(generate_passphrase(opts))
        except Exception as e: typer.secho(f"Error: {e}", fg=typer.colors.RED)

# ── STREAMLIT UI (uses CONFIG) ────────────────────────────────────────
def streamlit_ui() -> None:
    import streamlit as st

    # first-time session defaults
    if "show_sidebar" not in st.session_state: st.session_state["show_sidebar"] = True

    st.set_page_config(page_title="Passphrase Generator", page_icon="🔐", layout="centered")

    # THEME ────────────────────────────────────────────────────────────
    def _inject_theme(theme: str) -> None:
        if theme == "dark":
            st.markdown(
                """
                <style>
                    :root { color-scheme: dark; }
                    body, .stApp { background:#0e1117 !important; color:#f0f0f0 !important; }
                    .stTextInput>div>input, .stNumberInput input { background:#262730 !important; color:white !important; }
                    footer, header { visibility:hidden; }
                </style>
                """,
                unsafe_allow_html=True,
            )
        else:  # light
            st.markdown(
                """
                <style>
                    :root { color-scheme: light; }
                    body, .stApp { background:#ffffff !important; color:#111 !important; }
                    .stTextInput>div>input, .stNumberInput input { background:#f3f3f3 !important; color:#111 !important; }
                    footer, header { visibility:hidden; }
                </style>
                """,
                unsafe_allow_html=True,
            )

    _inject_theme(CONFIG.theme)

    # BACKGROUND ───────────────────────────────────────────────────────
    if CONFIG.show_background:
        with open(CONFIG.background_img, "rb") as f:
            encoded_bg = base64.b64encode(f.read()).decode()
        st.markdown(
            f"""
            <style>
                .stApp {{
                    background-image: linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.75)),
                                      url("data:image/jpeg;base64,{encoded_bg}");
                    background-size: cover;
                    background-position: center;
                    background-attachment: fixed;
                }}
            </style>
            """,
            unsafe_allow_html=True,
        )

    # PAGE TITLE
    col1, col2 = st.columns([9,1])
    with col1: st.markdown("### 🔐 Passphrase Generator")

    # HELP EXPANDER
    with st.expander("ℹ️ How to use this tool", expanded=False):
        st.markdown("- Generate secure, readable passphrases.\n- Toggle **Enforce complexity** for policy‑compliant passwords.\n- Use the CSV download to save multiple passphrases.")

    # SIDEBAR ──────────────────────────────────────────────────────────
    if st.session_state["show_sidebar"]:
        with st.sidebar:
            # LOGO
            if CONFIG.show_logo:
                with open(CONFIG.logo_img, "rb") as f:
                    logo64 = base64.b64encode(f.read()).decode()
                st.markdown(
                    f"""
                    <a href="https://syneater.com" target="_blank">
                        <img src="data:image/png;base64,{logo64}" style="width:100%;height:auto;" />
                    </a>
                    """,
                    unsafe_allow_html=True,
                )

            st.header("Options")
            lang = st.selectbox("Language", list(LANGUAGES.keys()), index=0,
                                format_func=lambda code: LANGUAGES.get(code, code))
            enforce_complexity = st.toggle("Enforce complexity", value=True)

            include_number = include_special = include_spaces = True
            custom_word = custom_number = custom_special = None
            number_mode = special_mode = "Random"
            default_words = 2 if enforce_complexity else 3

            if not enforce_complexity:
                include_number = st.toggle("Include number", value=True)
                include_special = st.toggle("Include special", value=True)
                include_spaces = st.toggle("Include spaces", value=True)
                if include_spaces: default_words = 3
                with st.expander("⚙️ Advanced Settings"):
                    cw = st.text_input("Custom word", help=f"Max {MAX_CUSTOM_WORD_LENGTH} chars")
                    if cw and (sw := cw.strip()[:MAX_CUSTOM_WORD_LENGTH]): custom_word = sw
                    if include_number:
                        number_mode = st.radio("Number mode", ["Random", "Custom"], horizontal=True)
                        if number_mode == "Custom":
                            cn = st.text_input(f"Custom number (max {MAX_CUSTOM_NUMBER_LENGTH} digits)")
                            if cn and cn.strip().isdigit() and len(cn.strip())<=MAX_CUSTOM_NUMBER_LENGTH:
                                custom_number = cn.strip()
                    if include_special:
                        special_mode = st.radio("Special char mode", ["Random","Custom"], horizontal=True)
                        if special_mode == "Custom":
                            cs = st.text_input("Custom symbol", max_chars=1)
                            if cs and cs.strip() in SPECIAL_CHARS: custom_special = cs.strip()

            word_count = st.slider("Number of words", 2, 8, value=default_words)
            count = st.number_input("How many passphrases?", 1, 20, value=3)

            opts = PassphraseOptions(words=word_count, lang=lang,
                                     include_number=include_number, number_mode=number_mode, custom_number=custom_number,
                                     include_special=include_special, special_mode=special_mode, custom_special=custom_special,
                                     include_spaces=include_spaces, custom_word=custom_word, enforce_complexity=enforce_complexity)
    else:
        opts = PassphraseOptions(); count = 3  # defaults if sidebar hidden

    # GENERATE BUTTON ──────────────────────────────────────────────────
    if st.button("🔐 Generate Passphrases", use_container_width=True):
        try:
            pwds = [generate_passphrase(opts) for _ in range(int(count))]
        except Exception as e:
            st.error("⚠️ " + str(e)); return
        st.success(f"Generated {len(pwds)} passphrase(s)")
        st.download_button("📄 Download CSV", "\n".join(pwds), "passphrases.csv", "text/csv")

        def _label(entropy): return ("🔴 Weak" if entropy<30 else
                                     "🟠 Moderate" if entropy<45 else
                                     "🟢 Strong" if entropy<60 else "🔵 Excellent")
        def _colour(entropy): return ("#ff4d4d" if entropy<30 else
                                      "#ffa500" if entropy<45 else
                                      "#38e888" if entropy<60 else "#1e90ff")

        for idx,p in enumerate(pwds,1):
            info=_analyse(p); ent=_entropy(info)
            st.markdown(f"### 🔐 #{idx}")
            st.code(p, language="text")
            st.markdown(f"<span style='color:{_colour(ent)};font-weight:bold'>Strength: {_label(ent)} ({ent:.2f} bits)</span>",
                        unsafe_allow_html=True)
            st.progress(min(int(ent*2),100), text=f"{ent:.2f} bits")
            st.divider()

    # FOOTER ───────────────────────────────────────────────────────────
    st.markdown(
        f"""
        <hr style="margin-top:3rem;margin-bottom:0;">
        <div style='text-align:center;padding-top:10px;font-size:0.9em;'>
            <a href="/Privacy_and_Security_Policy" target="_self">Privacy Policy</a> |
            <a href="/Terms_of_Use" target="_self">Terms of Use</a><br>
            {CONFIG.copyright}
        </div>
        """,
        unsafe_allow_html=True,
    )

# ── ENTRY POINT ───────────────────────────────────────────────────────
if __name__ == "__main__":
    try:
        import streamlit as _st
        streamlit_ui()
    except ModuleNotFoundError:
        app()
