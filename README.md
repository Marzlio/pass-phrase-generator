# Passphrase Generator

A fun and secure passphrase generator built using [Streamlit](https://streamlit.io/).  
It creates unique phrases by combining elements like articles, adjectives, verbs, subjects, objects, numbers, and symbols — ideal for passwords, project names, or memorable identifiers.

---

## Features

- ✅ Select which components to include: articles, adjectives, subjects, verbs, and objects.
- ✅ Numbers and symbols are **always included** for added complexity.
- ✅ Randomised insertion of all elements including number and symbol.
- ✅ Force-include any word or number.
- ✅ Toggle to **remove spaces** (for password-style output).
- ✅ Limits output to 64 characters max.
- ✅ Avoids duplicates using SHA256 hashing.

---

## Requirements

- Python 3.7+
- `streamlit`  
  *(Install via pip if not already installed)*

```bash
pip install streamlit
```

---

## Installation & Running

1. Clone this repository:

```bash
git clone https://github.com/Marzlio/pass-phrase-generator.git
```
cd pass-phrase-generator
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the app:
```bash
streamlit run app.py
```

---


## File Structure

```
├── README.md          # This file
├── assets/             # Static assets (images)
│   ├── background.jpg  # Background image
│   └── SyneaterLogo.png # Logo image
├── legal/               # Legal documents
│   ├── privacy_policy.md # Privacy policy document
│   └── terms_of_use.md    # Terms of use document
├── pages/              # Additional pages for Streamlit
│   ├── 1_Privacy_and_Security_Policy.py # Privacy policy page
│   └── 2_Terms_of_Use.py              # Terms of use page
├── main.py           # Main entrypoint script for the generator 
├── requirements.txt   # Python package dependencies
└── .streamlit/             # Streamlit configuration
    └── config.toml    # Configuration file for Streamlit
```

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## Author

[Marzlio](https://github.com/Marzlio)
