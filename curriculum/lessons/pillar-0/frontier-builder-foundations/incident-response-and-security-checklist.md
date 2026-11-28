---
description: Follow a calm, step-by-step triage playbook if something goes wrong, and keep a practical checklist for daily play, tribe ops, and deployments.
duration: 8 min
---

# Incident Response & Builder Security Checklist

When something goes wrong, panic causes second-order mistakes — like sending more SUI to a compromised wallet, changing passwords from an infected laptop, or clicking a "recovery service" scam. Use this lesson as a calm triage playbook and recurring checklist.

## First 10 Minutes: Triage Playbook by Scenario

Identify which scenario happened first, because the right response depends on whether an **account**, a **single transaction**, or your **entire machine** was compromised.

### Scenario A: Compromised Discord or OIDC Account
*(You scanned a scam QR code, pasted code into DevTools, or entered credentials on a phishing page.)*

1. **Change your password immediately from a clean device.** On Discord, changing your password immediately invalidates stolen authorization tokens and terminates active sessions.
2. **Revoke unauthorized apps & sessions:** Check *Authorized Apps / Connected Devices* on Discord, Google/Apple [OIDC](glossary:oidc), and GitHub, and remove anything unfamiliar.
3. **Enable phishing-resistant [MFA](glossary:mfa)** (hardware key or passkey) and check that recovery email/phone numbers were not altered by the attacker.
4. **Warn your community fast:** Message your tribe or friends via another channel so they do not click scam links sent from your hijacked account.

### Scenario B: You Signed a Suspicious Transaction / Wallet Drainer
*(Your machine is clean, but you approved a malicious transaction on a phishing site.)*

1. **Disconnect your wallet from the site and close the tab immediately.**
2. **Inspect the [Transaction Digest](glossary:transaction-digest)** on [SuiScan](glossary:suiscan) or [SuiVision](glossary:suivision) to see *exactly* which coins, NFTs, or capability objects (`OwnerCap`, `AdminCap`) moved.
3. **Assess remaining exposure:** On Sui, a single signed PTB cannot grant a permanent ERC-20-style allowance — what moved in that transaction is gone, and cannot be reversed. However, if any delegated capability, session key, or recovery factor was exposed, transfer remaining uncompromised assets to a **brand-new wallet**.
4. **Beware of "recovery scams":** Anyone DMing you claiming they can "hack back" or "recover" stolen onchain funds for a fee is a second scammer.

### Scenario C: Compromised Machine, Leaked Private Key, or Malicious `npm` Install
*(You ran a ClickFix command, installed a trojanized npm package, or exposed a Mainnet [private key](glossary:private-key) / `sui.keystore`.)*

1. **Disconnect the infected machine from the network immediately** (unplug Ethernet / disable Wi-Fi) to stop active exfiltration.
2. **Switch to a separate, clean device.** Do *not* rotate passwords or generate a new wallet on the infected machine.
3. **Rescue uncompromised assets first:** On the clean device, generate a brand-new wallet/mnemonic and transfer any remaining unaffected coins or capabilities out of the exposed address. Treat the compromised address and mnemonic as **permanently burned** — never reuse them.
4. **Rotate every secret that lived on that machine:**
   - GitHub, npm, SSH keys, and cloud tokens (AWS/GCP/Vercel/etc.)
   - Discord, Google/Apple OIDC, email, and password manager master password (if unlocked on that host)
   - Check GitHub repositories and npm packages for unauthorized public repos, rogue webhooks, or malicious published versions
5. **Wipe and reinstall the OS from clean media** before using the machine again.

### Scenario D: Compromised Production Deployer or `UpgradeCap`
1. **Alert users immediately** across all verified out-of-band channels (website, GitHub, Discord, X) so they stop interacting with the affected frontend or package.
2. **Execute governance / multisig contingencies:** If the [UpgradeCap](glossary:upgradecap) is protected by a [Multisig](glossary:multisig) and only one signer was compromised, rotate the compromised signer out immediately. If the sole `UpgradeCap` holder was compromised, notify ecosystem security contacts and assume the package can be upgraded maliciously at any moment.
3. **Preserve logs and digests** (transaction digests, package IDs, phishing URLs) to aid community warnings and incident analysis.

---

## Role-Based Security Checklists

### Every Pilot & Player
- [ ] Official EVE Frontier docs, portals, and explorers are bookmarked — never opened via search ads or unsolicited DMs.
- [ ] Unsolicited DMs from shared servers are restricted; cold "Support" DMs and urgent giveaway links are ignored.
- [ ] Primary OIDC account (Google/Apple), email, and Discord use unique password-manager passwords and phishing-resistant MFA (passkey or hardware key, with a backup method).
- [ ] Every wallet signing prompt is checked for exact domain, outgoing coins, and outgoing objects/capabilities (`OwnerCap`) before approval.
- [ ] Never run terminal, `Win+R`, or DevTools console commands suggested by a web page, CAPTCHA, or chat bot.

### Tribe & Community Admins
- [ ] Every moderator, admin, and developer role enforces hardware-backed MFA.
- [ ] `Administrator`, `Manage Webhooks`, `Manage Integrations`, and `@everyone` permissions follow strict least privilege.
- [ ] Bots, OAuth integrations, and published external invite links / vanity URLs are audited periodically.
- [ ] Moderators have an agreed out-of-band channel to verify urgent announcements and execute server lockdown within minutes.
- [ ] Shared tribe treasuries and key Smart Assembly capabilities live in a Sui Multisig rather than one officer's personal account.

### Move & dApp Builders
- [ ] Separate mnemonics, `sui.keystore` aliases, and browser profiles are used for Localnet, Testnet, and Mainnet / Stillness.
- [ ] `sui client active-env` and `sui client active-address` are verified before every publish or privileged CLI command.
- [ ] Offchain signatures (`signPersonalMessage`) and custom Move verifiers bind domain, network/tenant, package ID, expiry, and a single-use nonce.
- [ ] Production `UpgradeCap` and `AdminCap` are held in a hardware-backed Sui Multisig, and `sui::package` upgrade policies are tightened (`only_additive_upgrades`, `only_dep_upgrades`, or `make_immutable`) where appropriate.
- [ ] `pnpm` workspace enforces exact pinning (`savePrefix: ""`), `--frozen-lockfile`, pnpm v10's default build-script blocking (`onlyBuiltDependencies`), and `minimumReleaseAge`.
- [ ] Third-party Move libraries, custom math, and capability checks are audited and fuzz-tested before Mainnet deployment.
- [ ] Untrusted repos, hackathon code, and AI coding agents run inside isolated VMs, gVisor (`runsc`) containers, or sandboxes with zero Mainnet keys mounted.
- [ ] Published npm packages use OIDC Trusted Publishing instead of long-lived static tokens.

## Check Your Understanding

<details>
<summary>1. You accidentally pasted a ClickFix command on your laptop and suspect an infostealer ran. Why should you NOT change your passwords or create your new wallet on that same machine?</summary>

An active infostealer or remote access trojan can capture keystrokes, new passwords, session cookies, and newly generated mnemonics in real time. Disconnect the infected machine from the network immediately, switch to a **separate clean device** to rescue assets and rotate every exposed credential, and wipe/reinstall the compromised OS from clean media.

</details>

<details>
<summary>2. You realized you scanned a fake Discord verification QR code 60 seconds ago. What is the fastest single action that kicks the attacker out of your Discord session?</summary>

**Change your Discord password immediately** (from a clean device) — changing your password invalidates stolen authorization tokens and terminates active sessions globally. Then revoke unfamiliar *Authorized Apps*, confirm phishing-resistant MFA is active, and warn your friends/tribe not to click any links sent while your account was hijacked.

</details>

<details>
<summary>3. After signing a wallet drainer transaction on a phishing site, someone DMs you claiming they are a "blockchain recovery specialist" who can retrieve your stolen tokens for a small upfront fee. What should you do?</summary>

Block and report them immediately — this is a **recovery scam**. Finalized Sui transactions cannot be reversed by any third party; disconnect from the malicious site, inspect the transaction digest on SuiScan/SuiVision to verify what moved, and move any remaining exposed assets to a fresh wallet.

</details>

## Further Reading & Authoritative Resources

- **Mysten Labs / Sui Security Documentation:** `docs.sui.io` (zkLogin, Intent Signing, Package Upgrades, Multisig)
- **SlowMist:** *Blockchain Dark Forest Selfguard Handbook*
- **CISA:** *Phishing-Resistant MFA & Software Supply Chain Guidance* (`cisa.gov`)
- **NIST:** *SP 800-63B-4 Digital Identity Guidelines* (`pages.nist.gov`)
- **UK NCSC:** *Password, MFA & Cyber Aware Guidance* (`ncsc.gov.uk`)
- **Supply Chain & Anti-Phishing Intelligence:** Socket (`socket.dev`), Snyk (`snyk.io`), and Scam Sniffer
