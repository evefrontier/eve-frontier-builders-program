---
description: Understand why blockchain mistakes are irreversible and map the four attack layers an EVE Frontier player or builder must defend.
duration: 6 min
---

# Why On-Chain Security Is Different

In traditional games and web apps, a bad click or a stolen password is painful, but rarely permanent. Banks reverse fraudulent card charges, support teams reset compromised accounts, and publishers roll back stolen inventory.

On a public blockchain like Sui, **transactions are final**. Once you sign a transaction — or someone signs one using your keys — validators execute it in sub-second finality and record the result permanently. No support ticket can claw back transferred coins, reverse a surrendered Smart Assembly capability, or undo a malicious contract upgrade.

Security in EVE Frontier is not just about protecting a 12-word recovery phrase. Because the Frontier stack blends Web2 accounts, community platforms, developer tooling, and Sui onchain execution, attackers go after whichever layer is easiest to break.

## Why EVE Frontier Players and Builders Are Targets

Public blockchains make every balance, structure, and deployment visible by default. Anyone can inspect wallets, Smart Assemblies, and package upgrades on explorers like [SuiScan](glossary:suiscan) or [SuiVision](glossary:suivision).

That visibility gives attackers three advantages:

- **Target profiling:** Attackers watch public explorers, Discord builder channels, and hackathon leaderboards to identify active [builders](glossary:builder), tribe treasurers, and accounts holding SUI, `$EVE` and other tokens, [LUX](glossary:lux), or privileged onchain [capabilities](glossary:capability).
- **High-leverage objects:** In EVE Frontier, losing control of an address can mean more than losing currency. It can mean losing ownership of Smart Assemblies (`OwnerCap`) or control over a live Move package (`UpgradeCap`).
- **Low-friction monetization:** Automated sweeper scripts and wallet drainers let attackers convert a single compromised click into irreversible theft in seconds.

## The Four Attack Surfaces in EVE Frontier

Rather than treating security as a list of unrelated warnings, think of your setup as **four stacked layers**. A breach in an outer layer (like Discord or your laptop) frequently cascades inward until it reaches your onchain assets.

```mermaid
flowchart TD
    L1["Layer 1: Human & Community (Discord, Telegram, X, Fake Support)"] --> L2["Layer 2: Identity & Accounts (Google/Apple OIDC, Discord, GitHub, npm)"]
    L2 --> L3["Layer 3: Endpoint & Supply Chain (Browser Extensions, Infostealers, npm/pnpm, AI Agents)"]
    L3 --> L4["Layer 4: On-Chain & Signing (Wallet Drainers, PTBs, Move Bugs, UpgradeCap)"]
```

| Layer | What Lives Here | Common Failures | Covered In |
| --- | --- | --- | --- |
| **1. Human & Community** | Discord servers, Telegram groups, X posts, search ads, DMs | Clicking fake airdrops, trusting spoofed support servers, hijacked invites, or compromised mod announcements | Lessons 2 & 3 |
| **2. Identity & Accounts** | [OIDC](glossary:oidc) logins for [zkLogin](glossary:zklogin) / [EVE Vault](glossary:eve-vault), Discord, GitHub, npm | Reused passwords, weak or missing [MFA](glossary:mfa), real-time phishing of one-time codes | Lesson 4 |
| **3. Endpoint & Supply Chain** | Your OS, browser profiles, `~/.sui` keystore, `npm`/`pnpm` dependencies, AI coding agents | Running [ClickFix](glossary:clickfix) commands, [infostealers](glossary:infostealer), trojanized dependencies, unsandboxed agents | Lessons 7 & 8 |
| **4. On-Chain & Signing** | [Wallet](glossary:wallet) approvals, [Programmable Transaction Blocks](glossary:programmable-transaction-block), Move packages, [private keys](glossary:private-key) | Blind-signing [wallet drainers](glossary:wallet-drainer), Move logic bugs, reusing Testnet keys on Mainnet, hot `UpgradeCap` keys | Lessons 5, 6 & 7 |

## How This Module Is Structured

This module starts with threats that affect **every player, tribe member, and low-code builder** (Lessons 1–5), then builds into **developer and deployment security** for anyone writing code, running `pnpm` or Sui CLI, using AI coding agents, or publishing Move packages (Lessons 6–8). Lesson 9 brings everything together into an incident-response triage playbook and role-based checklists.

Even if you only use [EVE Vault](glossary:eve-vault) with [zkLogin](glossary:zklogin) and never touch a terminal, Lessons 1–5 and Lesson 9 cover the exact traps that account for the vast majority of real-world losses.

## Key Takeaways

- Onchain execution is irreversible: prevention and verification before signing matter far more than recovery afterward.
- EVE Frontier spans four connected surfaces — community chat, Web2 identity, your workstation, and onchain signing.
- Good security is layered: assume one control can fail, and make sure a single mistake cannot empty your wallet or hijack your deployment.

## Check Your Understanding

<details>
<summary>1. You use EVE Vault with zkLogin and never touch a raw seed phrase. Does that mean you only need to worry about onchain transactions?</summary>

No. EVE Frontier spans four connected attack layers: community platforms (Discord/Telegram), Web2 accounts (your Google/Apple OIDC login, Discord, GitHub), your workstation/dependencies, and onchain signing. Compromising an outer layer — like your OIDC login or your laptop — can still lock you out of your account or empty your assets.

</details>

<details>
<summary>2. Why does a public blockchain explorer like SuiScan change how you should think about personal security?</summary>

Every wallet balance, Smart Assembly, and capability (`OwnerCap`, `UpgradeCap`) is publicly visible onchain. Attackers routinely profile active builders, hackathon winners, and tribe treasurers from public explorers and community channels, then craft targeted lures aimed at those high-value accounts.

</details>

<details>
<summary>3. Why is layered defense essential onchain compared to traditional games or banking?</summary>

Onchain execution is irreversible — validators finalize transactions in under a second and no support team can reverse a transfer or undo a surrendered capability. Layered defense ensures that a single mistake (such as clicking a bad link or leaking one credential) cannot immediately compromise your assets or deployments.

</details>

## References

- SlowMist, *Blockchain Dark Forest Selfguard Handbook*
- Mysten Labs, *Sui Security Documentation* (`docs.sui.io`)
