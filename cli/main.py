from __future__ import annotations

import logging
import math
import secrets
from dataclasses import dataclass
from typing import Dict, List

import typer
import unidecode
from wordfreq import top_n_list

try:
    from zxcvbn import password_strength as _zx

    def _analyse(pwd: str) -> Dict:
        return _zx(pwd)

    def _entropy(info: Dict) -> float:
        return info.get("entropy", info["guesses_log10"] * math.log2(10))
except (ImportError, AttributeError):
    from zxcvbn import zxcvbn as _zx

    def _analyse(pwd: str) -> Dict:
        return _zx(pwd)

    def _entropy(info: Dict) -> float:
        return info["guesses_log10"] * math.log2(10)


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
    return words


def _secure_choice(seq):
    return _rng.choice(seq)


def _valid_number(token):
    return token.strip() if token and token.strip().isdigit() else None


def _valid_special(token):
    return token.strip() if token and token.strip() in SPECIAL_CHARS else None


@dataclass(slots=True)
class PassphraseOptions:
    words: int = 4
    lang: str = "en"
    include_number: bool = True
    number_mode: str = "Random"
    custom_number: str | None = None
    include_special: bool = True
    special_mode: str = "Random"
    custom_special: str | None = None
    include_spaces: bool = True
    custom_word: str | None = None
    enforce_complexity: bool = True

    def delimiter(self) -> str:
        return " " if self.include_spaces else ""


def meets_complexity(pwd: str) -> bool:
    info = _analyse(pwd)
    return info["guesses_log10"] >= 8 and len(pwd) >= 15


def generate_passphrase(opts: PassphraseOptions) -> str:
    wordlist = _get_wordlist(opts.lang)
    parts = (
        _rng.sample(wordlist, opts.words)
        if opts.words <= len(wordlist)
        else [_secure_choice(wordlist) for _ in range(opts.words)]
    )
    if opts.custom_word:
        custom = opts.custom_word.strip()[:MAX_CUSTOM_WORD_LENGTH]
        parts[_rng.randrange(len(parts))] = custom
    parts[_rng.randrange(len(parts))] = parts[_rng.randrange(len(parts))].capitalize()

    def _insert_random(token: str):
        parts.insert(_rng.randrange(len(parts) + 1), token)

    if opts.include_number or opts.enforce_complexity:
        if opts.number_mode == "Custom" and (num := _valid_number(opts.custom_number)):
            number = num
        else:
            dlen = _rng.choice([1, 2, 3, 4])
            number = str(_rng.randrange(10 ** (dlen - 1), 10**dlen))
        _insert_random(number)

    if opts.include_special or opts.enforce_complexity:
        sp = _valid_special(opts.custom_special) if opts.special_mode == "Custom" else None
        _insert_random(sp or _secure_choice(SPECIAL_CHARS))

    candidate = opts.delimiter().join(parts)
    if not opts.include_spaces:
        t = candidate.split()
        _rng.shuffle(t)
        candidate = "".join(t)
    if len(candidate) > MAX_LENGTH:
        raise ValueError(f"Generated passphrase exceeds {MAX_LENGTH} chars")
    if opts.enforce_complexity and not meets_complexity(candidate):
        return generate_passphrase(opts)
    return candidate


app = typer.Typer(add_help_option=True, help="Generate entropy-based passphrases from the terminal.")


@app.command("new", help="Print one or more passphrases to stdout.")
def new(
    words: int = typer.Option(4, "--words", min=2, max=8),
    count: int = typer.Option(1, "--count", min=1, max=50),
    lang: str = typer.Option("en", "--lang"),
    number: str = typer.Option(None, "--number"),
    special: str = typer.Option(None, "--special"),
    debug: bool = typer.Option(False, "--debug"),
):
    if debug:
        logger.setLevel(logging.DEBUG)
        logging.getLogger().setLevel(logging.DEBUG)
    opts = PassphraseOptions(
        words=words,
        lang=lang,
        include_number=True,
        number_mode="Custom" if number else "Random",
        custom_number=number,
        include_special=True,
        special_mode="Custom" if special else "Random",
        custom_special=special,
    )
    for _ in range(count):
        try:
            typer.echo(generate_passphrase(opts))
        except Exception as e:
            typer.secho(f"Error: {e}", fg=typer.colors.RED)


if __name__ == "__main__":
    app()
