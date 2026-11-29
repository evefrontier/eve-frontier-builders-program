---
description: Defend your OIDC login, Discord, GitHub, and npm accounts against credential stuffing and password spraying using modern NIST/CISA authentication standards.
duration: 10 min
---

# Account Security: Passwords, Managers & Phishing-Resistant MFA

Traditional Web3 guides often assume your only secret is a seed phrase. In EVE Frontier, your Web2 accounts — your Google or Apple [OIDC](glossary:oidc) login, Discord, GitHub, email, and npm account — sit directly in your security perimeter. Securing them properly closes off the easiest entry point for attackers.

## How Password Attacks Actually Work

Attackers rarely sit at a login page guessing one person's password repeatedly. Modern account takeovers rely on two automated techniques:

- **[Credential stuffing](glossary:credential-stuffing):** Attackers take billions of email-and-password pairs leaked from unrelated third-party data breaches and automatically test them against high-value services (Google, Discord, GitHub, exchanges). If you ever reused a password, an old breach from years ago can unlock your accounts today.
- **[Password spraying](glossary:password-spraying):** Instead of trying 1,000 passwords against one account (which triggers lockouts), attackers try **one** common password (such as `Summer2026!` or `Password123!`) across thousands of accounts, wait, and try the next common password.

Both attacks fail completely when every account has a long, unique password backed by strong [MFA](glossary:mfa).

## Modern Password Standards (NIST SP 800-63B-4, CISA & NCSC)

Decades of security research proved that old corporate rules — forcing arcane symbols (`!@#$`) and mandatory 90-day password changes — actually *weakened* security by nudging people into predictable increments (`Winter2025!` → `Spring2026!`).

Finalized **NIST SP 800-63B-4** guidelines, alongside CISA and UK NCSC recommendations, replace those myths with three clear principles:

1. **Length beats arbitrary complexity:** NIST SP 800-63B-4 mandates a minimum of **15 characters** for single-factor (password-only) logins and at least **8 characters** when paired with MFA, while instructing systems to allow at least 64 characters, spaces, and Unicode so passphrases and generated passwords work seamlessly.
2. **Absolute uniqueness:** Never reuse a password across any two services. Every login must be independent so a breach on one site cannot cascade.
3. **Screen against known breaches:** Never use passwords that appear in public breach corpuses, common wordlists, or predictable seasonal patterns.

## Password Managers as Anti-Phishing Tools

No human can memorize 100 unique, random 20-character passwords. A reputable password manager (such as Bitwarden, 1Password, or KeePassXC) solves two problems at once:

- **Eliminates reuse:** Generates and stores a distinct, high-entropy password for every site.
- **Catches phishing automatically:** Browser autofill checks the **exact website domain**. If you land on a lookalike domain such as `evefrontler.com` or `npmjs.help`, your password manager refuses to autofill — giving you an instant warning that something is wrong.

**Protect your vault itself:** Lock your password manager with a long, unique random passphrase (such as 5–6 unrelated words generated with [EFF's Diceware method](https://www.eff.org/dice), which produces high-entropy, memorizable passphrases without human bias), enable phishing-resistant MFA on the vault account, and store an offline printed emergency recovery kit in a safe physical location.

## The MFA Strength Ladder

Not all Multi-Factor Authentication is equally strong. CISA and NCSC rank MFA methods into clear tiers:

| Tier | Method | Stops Credential Stuffing? | Stops Real-Time Phishing (AiTM)? | Notes |
| --- | --- | --- | --- | --- |
| **Weak** | SMS codes, email OTP, unnumbered push prompts | Partially | No | Vulnerable to SIM swapping, email compromise, and MFA fatigue ("push bombing") |
| **Good Baseline** | App-based TOTP (authenticator app) | Yes | No | Strong against password reuse, but real-time phishing proxies can still capture a live 6-digit code |
| **Gold Standard** | **Phishing-Resistant MFA** — [FIDO2](glossary:fido2) hardware keys (e.g., YubiKey) & [Passkeys](glossary:passkey) | Yes | **Yes** | Cryptographically bound to the real domain via WebAuthn ([Secp256r1](glossary:secp256r1) / FIDO2); refuses to sign on phishing domains |

Why does that third column matter so much? In the September 2025 npm `chalk`/`debug` supply-chain compromise (covered in Lesson 8), an attacker phished a maintainer's password **and a live TOTP code** via a lookalike domain (`npmjs.help`). Had the login required a FIDO2 hardware key or passkey, the browser would have rejected the fake domain automatically.

## EVE Frontier & Sui `zkLogin`: What Happens If Your OIDC Account Is Compromised?

EVE Frontier uses [EVE Vault](glossary:eve-vault) with Sui [zkLogin](glossary:zklogin), which lets players authenticate onchain via standard [OIDC](glossary:oidc) providers (such as Google or Apple) rather than managing a raw seed phrase directly.

It is important to understand *exactly* what zkLogin protects — and what it does **not** protect:

```mermaid
flowchart LR
    JWT["1. OIDC Login / JWT (Google, Apple, etc.)"] --> Proof["zkLogin Authorization"]
    Salt["2. User Salt (Per-User Secret)"] --> Proof
    Eph["3. Ephemeral Key Pair (Device Session, Bounded by max_epoch)"] --> Proof
    Proof --> Addr["Sui On-Chain Address"]
```

- **Why a leaked OIDC password alone is not instant theft:** According to Mysten Labs' zkLogin security architecture, authorizing a transaction requires three separate pieces — a valid OIDC JWT, your per-user **salt**, and an active **ephemeral key pair**. If an attacker only steals your Google password and does not have your salt, they cannot derive your Sui address or generate a valid Groth16 proof on their own.
- **Why OIDC compromise is STILL catastrophic:**
  1. **Permanent account lockout:** Because zkLogin does not rely on a traditional seed phrase, if an attacker hijacks your Google/Apple account and changes your recovery options — or if the provider permanently suspends the account — **you can permanently lose access to your zkLogin address and assets**.
  2. **Combined compromise:** If the attacker also obtains your salt (for example, via a compromised device or a breached salt-management backend), an OIDC takeover becomes full control over your address.

**Actionable priority:** Put **phishing-resistant MFA (hardware security keys or passkeys)** on your primary OIDC account (Google/Apple), your recovery email, Discord, GitHub, and npm — and register at least **two** backup security keys or recovery methods so losing one device never locks you out. For high-value treasuries or tribe operations, consider a Sui [Multisig](glossary:multisig) so no single OIDC account is a single point of failure.

## Check Your Understanding

<details>
<summary>1. Why does using a password manager protect you against phishing in addition to stopping credential stuffing?</summary>

A password manager eliminates password reuse (blocking credential stuffing and password spraying), **and** its browser autofill checks the exact website domain. If you land on a typosquatted phishing site like `npmjs.help` instead of `npmjs.com`, autofill refuses to populate your credentials — alerting you immediately that the domain does not match.

</details>

<details>
<summary>2. Why do CISA and NCSC recommend FIDO2 hardware keys or passkeys over app-based 6-digit TOTP codes for high-value accounts?</summary>

While TOTP stops password reuse attacks, a real-time Adversary-in-the-Middle (AiTM) phishing site can capture both your password and your live 6-digit code in seconds (as happened in the September 2025 npm `chalk`/`debug` compromise). FIDO2 security keys and passkeys cryptographically bind authentication to the real domain, so the browser refuses to authenticate on a lookalike phishing site.

</details>

<details>
<summary>3. With Sui zkLogin, if someone steals your Google or Apple OIDC password alone, what is the biggest immediate danger even if your user salt is stored separately?</summary>

Even if an attacker cannot immediately derive your Sui address without your salt, hijacking your OIDC account lets them change recovery options or trigger an account suspension — causing **permanent lockout** from your zkLogin address (and full fund theft if they also obtain your salt or device session). Lock down your OIDC login with phishing-resistant MFA and at least two backup recovery methods.

</details>

## References

- CISA (n.d.) *Multi-Factor Authentication (MFA) and Phishing-Resistant MFA Guidance*. Available at: [https://www.cisa.gov/MFA](https://www.cisa.gov/MFA) (Accessed: 29 November 2026).
- Electronic Frontier Foundation (EFF) (n.d.) *EFF's New Wordlists for Random Passphrases (Diceware)*. Available at: [https://www.eff.org/dice](https://www.eff.org/dice) (Accessed: 29 November 2026).
- Mysten Labs (n.d.) *zkLogin Integration and Security Considerations*. Available at: [https://docs.sui.io/sui-stack/zklogin-integration/zklogin](https://docs.sui.io/sui-stack/zklogin-integration/zklogin) (Accessed: 29 November 2026).
- National Cyber Security Centre (NCSC) (n.d.) *Multi-factor authentication for your corporate online services*. Available at: [https://www.ncsc.gov.uk/collection/mfa-for-your-corporate-online-services](https://www.ncsc.gov.uk/collection/mfa-for-your-corporate-online-services) (Accessed: 29 November 2026).
- National Cyber Security Centre (NCSC) (n.d.) *Password administration for system owners*. Available at: [https://www.ncsc.gov.uk/collection/passwords](https://www.ncsc.gov.uk/collection/passwords) (Accessed: 29 November 2026).
- National Institute of Standards and Technology (NIST) (2025) *Special Publication 800-63B-4: Digital Identity Guidelines — Authentication and Authenticator Management*. Available at: [https://csrc.nist.gov/pubs/sp/800/63/b/4/final](https://csrc.nist.gov/pubs/sp/800/63/b/4/final) (Accessed: 29 November 2026).
