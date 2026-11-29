---
description: See how a compromised developer laptop leads to drained wallets and hijacked Move packages via UpgradeCap, and how to architect defenses that eliminate single points of failure.
duration: 12 min
---

# Endpoint Compromise, Stolen Private Keys & Malicious Contract Upgrades

A smart contract audit only verifies the code you publish today. If an attacker compromises your laptop and steals the keys sitting on disk, they can bypass every audit — draining your wallets in seconds and silently upgrading your live Move [packages](glossary:package) to become malicious.

## How Builder Machines Get Compromised

CISA and the FBI have documented persistent campaigns by state-sponsored APT groups such as Lazarus (TraderTraitor) specifically targeting Web3 engineers, hackathon builders, and project founders. Common initial-access vectors include:

- **[ClickFix](glossary:clickfix) lures** from fake CAPTCHAs, verification portals, or hijacked Discord invites (Lessons 2 & 3).
- **Trojanized "coding test" or "review my repo" repositories:** A spear-phishing recruiter or collaborator sends a repo containing malicious `npm` scripts, poisoned VS Code tasks (`.vscode/tasks.json`), or hidden build hooks that execute the moment you open or install the project.
- **Malicious browser extensions & cracked software:** Fake crypto tools, PDF converters, or pirated utilities bundled with **[infostealers](glossary:infostealer)**.
- **Compromised open-source dependencies** pulled in during `npm install` or `pnpm install` (Lesson 8).

Once an infostealer runs on a developer machine, it sweeps high-value paths automatically in seconds:
- Browser wallet vaults, saved passwords, and active session cookies (bypassing MFA on logged-in sites)
- Discord desktop local storage tokens
- Local Sui keystores (`~/.sui/sui_config/sui.keystore`)
- `.env` files, `~/.ssh/`, cloud CLI credentials (`~/.aws`, `~/.config/gcloud`), GitHub tokens, and npm tokens

## Blast Radius #1: Automated Account & Capability Draining

The moment a stolen [private key](glossary:private-key) hits an attacker's infrastructure, automated **sweeper bots** take over:

- Native SUI, `$EVE`, and other fungible tokens or transferable onchain assets are transferred out within seconds.
- Transferable onchain [capabilities](glossary:capability) — such as an `OwnerCap` controlling Smart Storage Units, Smart Gates, or Smart Turrets, or an `AdminCap` controlling protocol parameters — are swept to attacker-controlled addresses.
- Even if you later send SUI to the compromised address to pay gas for rescuing remaining items, sweeper bots monitor the address continuously and steal incoming gas before your rescue transaction lands.

## Blast Radius #2: Turning Deployed Contracts Malicious via `UpgradeCap`

On Sui, package upgradeability is built into the protocol through an owned object called an **[UpgradeCap](glossary:upgradecap)**. When you publish a Move package with `sui client publish`, Sui mints an `UpgradeCap` and sends it to the publisher address.

Whoever holds that `UpgradeCap` holds authority to issue an `UpgradeTicket` and publish a new version of the package while keeping its existing onchain state and linkage.

```mermaid
flowchart TD
    subgraph Vulnerable["Vulnerable Pattern: Hot Deployer Key on Laptop"]
        V1["Developer Laptop Compromised"] --> V2["Infostealer Extracts ~/.sui/sui_config/sui.keystore"]
        V2 --> V3["Attacker Controls Deployer Address & UpgradeCap"]
        V3 --> V4["Publishes Malicious Package Upgrade (Bypasses All Prior Audits)"]
    end

    subgraph Hardened["Hardened Pattern: Multisig + Restricted Upgrade Policy"]
        H1["Developer Laptop Compromised"] --> H2["Only Testnet Keys on Laptop (No Production UpgradeCap)"]
        H2 --> H3["Production UpgradeCap Held in 2-of-3 Hardware Sui Multisig"]
        H3 --> H4["Upgrade Blocked; Policy Tightened via sui::package"]
    end
```

If your production `UpgradeCap` lives on a single hot key stored in `~/.sui/sui_config/sui.keystore` on your daily laptop, one compromised machine turns a trusted, audited Smart Assembly extension or dApp backend into a malicious contract that drains every user interacting with it.

## Architectural & Operational Defenses

### 1. Never Hold Production `UpgradeCap` or `AdminCap` on a Single Hot Key
- Immediately after publishing a production Move package, transfer its `UpgradeCap` (and any `AdminCap` or treasury authority) to a **Sui [Multisig](glossary:multisig)** (for example, 2-of-3 or 3-of-5 independent signers) backed by hardware wallets.
- Note that a Sui Multisig is a separate onchain governance address managed via hardware signers and Sui CLI or multisig tooling — not inside your personal [EVE Vault](glossary:eve-vault) `zkLogin` wallet.
- Pair multisig governance with an onchain **timelock** for community-facing protocols so users have advance warning before any upgrade executes.

### 2. Tighten Sui Upgrade Policies (One-Way Ratchet)
Sui's `sui::package` module lets you restrict what an `UpgradeCap` is allowed to change. Crucially, **upgrade policy restrictions are strictly one-way** — once tightened, they can never be loosened, even by the `UpgradeCap` holder:

| Policy | `sui::package` Function | What Remains Allowed |
| --- | --- | --- |
| **Compatible** *(default)* | *(initial state)* | Modify function bodies and add new modules/functions while preserving binary/layout compatibility |
| **Additive Only** | `only_additive_upgrades(&mut cap)` | Only add new modules, structs, or functions — existing code and public signatures are frozen |
| **Dependency Only** | `only_dep_upgrades(&mut cap)` | Only update package dependencies — no code changes or additions to the package itself |
| **Immutable** | `make_immutable(cap)` | Consumes and destroys the `UpgradeCap` — the package can **never** be upgraded again |

If a Smart Assembly extension or core contract is stable and does not need logic rewrites, restricting it with `only_additive_upgrades`, `only_dep_upgrades`, or `make_immutable` permanently eliminates malicious-upgrade risk.

### 3. Keep Plaintext Production Keys Off Developer Machines
- Never put Mainnet private keys or mnemonics in `.env` files, shell scripts, cloud notes, or unencrypted disk backups.
- Separate hot Testnet CLI profiles from production signing completely; use hardware signing devices for Mainnet [Sui CLI](glossary:sui-cli) or multisig approvals.

### 4. Endpoint Security Baseline
- Enable **full-disk encryption** (FileVault on macOS, LUKS on Linux, BitLocker on Windows).
- Keep your OS, browser, and wallet extensions updated automatically.
- Minimize installed browser extensions — every extension with broad site permissions is a potential credential/signing interceptor.
- Use a dedicated, clean browser profile exclusively for signing Mainnet transactions, and isolate untrusted coding work (covered next in Lesson 8).

## Key Takeaways

- A compromised laptop exposes local browser vaults, session tokens, `.env` files, and `~/.sui/sui_config/sui.keystore` simultaneously.
- Losing an `UpgradeCap` lets an attacker replace audited Move code with a malicious upgrade.
- Eliminate single points of failure with **Sui Multisig**, hardware signers, and one-way `sui::package` upgrade policy restrictions.

## Check Your Understanding

<details>
<summary>1. Your Smart Assembly Move package passed a full security audit, and you keep its `UpgradeCap` in your default `~/.sui/sui_config/sui.keystore` on your daily laptop. Why does a laptop compromise defeat the audit?</summary>

An infostealer can extract `~/.sui/sui_config/sui.keystore` in seconds and gain control of the `UpgradeCap` object. With `UpgradeCap`, the attacker can authorize and publish a malicious new package version that bypasses every prior audit and drains users interacting with the contract.

</details>

<details>
<summary>2. What two Sui-native safeguards eliminate single-laptop risk for a deployed production package?</summary>

First, immediately transfer `UpgradeCap` (and any `AdminCap` or treasury) into a **hardware-backed Sui Multisig** (such as 2-of-3 or 3-of-5 independent signers). Second, tighten the package's one-way upgrade policy using `sui::package` functions — `only_additive_upgrades`, `only_dep_upgrades`, or permanently locking it with `make_immutable` once finalized.

</details>

<details>
<summary>3. Why does sending extra SUI to a compromised wallet to pay gas for rescuing remaining items usually backfire?</summary>

Attackers run automated **sweeper bots** that watch compromised addresses continuously and drain incoming SUI faster than a human can manually submit a rescue transaction. If you must rescue unaffected objects from a compromised address, use a clean device and a **sponsored transaction** (or separate recovery plan) rather than funding the compromised address directly.

</details>

<details>
<summary>4. When should you consider calling `sui::package::make_immutable` on a Move package?</summary>

Call `make_immutable` once a package's logic is finalized and no future upgrades should ever be possible. It permanently destroys the `UpgradeCap` onchain, proving to users and integrators that neither you nor a compromised key can ever alter the package's behavior.

</details>

## References

- Mysten Labs (n.d.) *Multisig Transactions*. Available at: [https://docs.sui.io/develop/transactions/transaction-auth/multisig](https://docs.sui.io/develop/transactions/transaction-auth/multisig) (Accessed: 29 November 2026).
- Mysten Labs (n.d.) *Upgrading Packages*. Available at: [https://docs.sui.io/develop/publish-upgrade-packages/upgrade](https://docs.sui.io/develop/publish-upgrade-packages/upgrade) (Accessed: 29 November 2026).
- CISA and FBI (2022) *TraderTraitor: North Korean State-Sponsored APT Targets Blockchain Companies*. Available at: [https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-108a](https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-108a) (Accessed: 29 November 2026).
- The Move Book (n.d.) *Packages and Package Upgrades*. Available at: [https://move-book.com/concepts/packages/](https://move-book.com/concepts/packages/) (Accessed: 29 November 2026).
- Trail of Bits (n.d.) *Building Secure Contracts*. Available at: [https://secure-contracts.com/](https://secure-contracts.com/) (Accessed: 29 November 2026).
