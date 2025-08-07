# Privacy & Security Policy  
_Last updated: 7 August 2025_

**Our commitment**  
Marzlio built the Passphrase Generator to help people create strong, memorable passphrases.  
Protecting your privacy is fundamental to that mission.

---

## 1  What we **never** collect
* **No passphrases are logged, stored or transmitted** beyond the life‑span of the response.  
* No tracking cookies, analytics beacons or device‑fingerprinting code are present.  
* We do not request or store names, e‑mail addresses or other personal identifiers.  
* Cloudflare, our edge provider, keeps standard access logs (IP address, User‑Agent, timestamp) for **≤ 24 h** for abuse prevention and then deletes them automatically.

## 2  How the generator works
When you press **Generate**, a cryptographically secure random number generator assembles a passphrase from a public word list and optional digits/symbols.  
If generation occurs client‑side, the algorithm runs entirely inside your browser; if server‑side, each request is handled statelessly—no input or output is written to disk.

## 3  Secure connection
All traffic between your browser and Cloudflare is protected with TLS 1.3.  
Cloudflare connects to our origin over HTTP, but the link is protected inside their network.  Public requests over HTTP are redirected to HTTPS, and an HSTS header enforces future HTTPS use.

## 4  Open source & transparency
The full source code—including this document—is on GitHub:  
<https://github.com/Marzlio/pass-phrase-generator>.  
Security researchers are welcome to audit and report findings.

## 5  Contact
Questions or vulnerability reports → **MarzlioZA@gmail.com**.

_This policy may change if operational or legal requirements evolve.  
Material changes will be announced on this page._
