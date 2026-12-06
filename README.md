# Password Toolkit

**Live demo:** [https://ryadlagdim.github.io/password-toolkit/](https://ryadlagdim.github.io/password-toolkit/)

Generates strong passwords with the Web Crypto API and rates the strength of any password you type. Everything runs in your browser; nothing is sent anywhere.

## Screenshots

![Generator and strength checker](screenshots/app.png)

Responsive from 375px phones to wide desktops:

<img src="screenshots/mobile.png" alt="Mobile view" width="260">

_Screenshots are real captures of the running project._

## Features

- Cryptographically secure randomness with rejection sampling (no modulo bias)
- Length 8 to 128, choose lowercase, uppercase, digits, symbols
- Always includes at least one character of every selected type
- Skips look-alike characters (l, I, O, 0, 1)
- Entropy-based strength meter that penalises repeats, sequences and common passwords
- Clear error messages for invalid options

## Requirements

Node.js 16+ (only for the tests)

## Run

Open `index.html` in a browser.

## Tests

```bash
node tests/password.test.js   # or: npm test
```

9 tests including a uniformity check on 20,000 samples and validation of bad input.

## Project structure

```
index.html
styles.css
src/password.js   # generator + strength estimator (UMD)
src/app.js
tests/password.test.js
```

## License

MIT
