import streamlit as st
from pathlib import Path

st.set_page_config(page_title="Terms of Use", layout="wide")

terms_md = Path("legal/terms_of_use.md").read_text(encoding="utf-8")
st.markdown(terms_md, unsafe_allow_html=False)
