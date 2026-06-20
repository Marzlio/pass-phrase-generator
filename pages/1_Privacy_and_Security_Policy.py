import streamlit as st
from pathlib import Path

st.set_page_config(page_title="Privacy & Security Policy", layout="wide")

policy_md = Path("legal/privacy_policy.md").read_text(encoding="utf-8")
st.markdown(policy_md, unsafe_allow_html=False)
