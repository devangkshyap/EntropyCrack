# Local wordlist setup

Place a wordlist named `common.txt` in this directory. Use a plain-text file with one word per line; ASCII and Latin-1 encodings are supported. Restart the Flask backend after adding or changing the file.

The dictionary and mutation simulations, memorable-password generation, and local breach-check fallback depend on this file. Without a non-empty `common.txt`, the dashboard displays a warning and those wordlist-dependent operations report that they are unavailable.

Wordlists are intentionally excluded from Git by the repository's root `.gitignore`. Use only a list you have permission to use, and do not commit it. The backend currently reads `common.txt`; `combined.txt` is not used.
