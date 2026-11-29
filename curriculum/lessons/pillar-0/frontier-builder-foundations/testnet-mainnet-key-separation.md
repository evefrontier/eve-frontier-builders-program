---
description: Understand why reusing private keys between Testnet and Mainnet exposes you to cross-network replay attacks, accidental signing, and key leaks.
duration: 10 min
---

# Testnet vs. Mainnet: Private Key Reuse & Replay Attacks

When you start building on Sui, it is tempting to import one wallet or mnemonic everywhere — using the same [private key](glossary:private-key) on [Localnet](glossary:localnet), [Testnet](glossary:testnet), and [Mainnet](glossary:mainnet) so you only have one address to remember.

That shortcut is one of the most common self-inflicted security failures in Web3 development. Reusing keys across networks creates three distinct risks: **cross-network replay attacks**, **accidental key leakage**, and **wrong-network signing mistakes**.

## What Is a Replay Attack?

A **[replay attack](glossary:replay-attack)** happens when an attacker captures a valid cryptographic signature you produced in one environment (for example, on a Testnet app or an earlier session) and resubmits that exact signature in another environment (Mainnet or the live EVE Frontier `stillness` [tenant](glossary:tenant)) where the same key controls real value.

### EVM vs. Sui: How Protocol Replay Protection Differs

Because many developers learn about replay attacks from Ethereum, it is worth being exact about what Sui protects automatically — and what it does **not**:

- **EVM & EIP-155:** On early Ethereum, transactions had no network identifier, so reusing a key across forked networks (such as Ethereum and Ethereum Classic) allowed direct transaction replay. EIP-155 fixed this by mixing a `chainId` into every transaction's signing hash, and EIP-712 added structured domain separators for offchain signatures.
- **Sui Native Transactions (`TransactionDataV1`):** Sui's `TransactionDataV1` struct contains four fields: `kind`, `sender`, `gas_data`, and `expiration`. Unlike EVM, it does **not** carry a standalone `chain_id` field. Instead, native Sui transactions resist cross-network and same-network replay automatically because:
  1. Every transaction must reference explicit owned gas coin `ObjectRef` tuples `(ObjectID, SequenceNumber, ObjectDigest)` (plus any owned input objects). Those object IDs and cryptographic digests only exist on the originating network.
  2. Once executed, the referenced objects increment their version numbers, invalidating any attempt to replay the same transaction again.
- **Sui [Intent Signing](glossary:intent-signing):** Every Sui signature commits to an `IntentMessage` prefixed with `IntentScope`, `IntentVersion`, and `AppId`. Separating `IntentScope::PersonalMessage` from `IntentScope::TransactionData` ensures a signed offchain message can never be reinterpreted as an executable onchain transaction.

### Where Replay Attacks STILL Succeed on Sui

Native object versioning only protects standard onchain transactions. **Replay attacks still happen at the application and offchain signature layer** whenever the same key is reused across Testnet and Mainnet:

| Attack Vector | How It Happens | How to Prevent It |
| --- | --- | --- |
| **Offchain authentication (`signPersonalMessage`)** | A Testnet dApp asks you to sign `"Login to Frontier Tool"` with no network, tenant, domain, or nonce. An attacker replays that signature to log into the Mainnet version of the same service as you. | Include exact domain, network (`testnet` vs. `mainnet`), EVE Frontier [tenant](glossary:tenant) (`stillness` vs. test), expiry timestamp, and a single-use server nonce in every signed message. |
| **Custom Move signature verification** | A Move contract verifies raw bytes using `sui::ed25519` or `sui::ecdsa_k1` without embedding the package ID, target object ID, network context, and a consumed nonce. | Always domain-separate custom signatures with package ID, object ID, tenant/network tag, and onchain nonce tracking. |
| **Cross-environment sponsored/meta intents** | An offchain backend signs or accepts meta-action payloads that fail to verify the target environment before forwarding. | Bind every meta-action payload explicitly to the environment and validate it on both backend and Move contract sides. |

## The Even Bigger Everyday Risk: Testnet Key Leakage

Even where protocol-level replay is blocked, reusing a Mainnet key on Testnet is dangerous because **developers treat Testnet keys casually**:

- Testnet private keys regularly end up in `.env` files, shell command history, CI build logs, Discord troubleshooting snippets, public GitHub gists, or AI coding prompts.
- Builders connect Testnet wallets to experimental hackathon frontends and half-finished dApps.
- If the exact same key (or the same recovery mnemonic) controls your Mainnet / Stillness address, **one casual Testnet leak immediately drains your Mainnet account** — no replay attack required.

Reusing keys also causes **fat-finger deployments** (accidentally running `sui client publish` against `mainnet` while thinking your [Sui CLI](glossary:sui-cli) is pointed at `testnet`) and links your public developer testing activity directly to your live game identity.

## Practical Key Hygiene for Builders

Follow strict environment separation from day one:

1. **Separate mnemonics per environment:** Generate completely independent keypairs/mnemonics for `localnet`, `testnet`, and `mainnet` (never derive Testnet and Mainnet accounts from the same seed phrase).
2. **Separate browser profiles:** Keep a dedicated "Dev / Testnet" browser profile with Testnet wallets and dev extensions, completely isolated from your personal / Mainnet wallet profile.
3. **Verify your CLI context before every publish:** Always check the active network and address (`sui client active-env` and `sui client active-address`) before running privileged commands.
4. **Keep Mainnet keys off dev laptops:** For live Mainnet / Stillness deployments and high-value accounts, use hardware-backed signing or a Sui [Multisig](glossary:multisig) rather than a plaintext key inside `~/.sui/sui_config/sui.keystore`.

## Key Takeaways

- Sui's object versioning and [Intent Signing](glossary:intent-signing) prevent naive raw transaction replay between Testnet and Mainnet, **not** offchain/custom signature replay or Testnet key leakage.
- Never share a private key or mnemonic across Localnet, Testnet, and Mainnet.
- If you build dApps that use `signPersonalMessage` or `sui::ed25519` ([Ed25519](glossary:ed25519)) verification, bind every signature to the network, tenant, package/app, expiry, and a single-use nonce.

## Check Your Understanding

<details>
<summary>1. If Sui's object versioning and Intent Signing already stop raw Testnet transactions from being replayed on Mainnet, why is reusing your Mainnet private key on Testnet still dangerous?</summary>

Two major reasons: first, **application-layer replay attacks** still work on offchain signatures (`signPersonalMessage`) and custom Move verifiers (`sui::ed25519`) if the payload omits network, tenant, package ID, expiry, or nonce binding. Second, Testnet keys are handled far more casually (pasted into `.env` files, CI logs, or untrusted hackathon dApps) — leaking that shared key or mnemonic immediately compromises your Mainnet account.

</details>

<details>
<summary>2. You are building an EVE Frontier dApp that asks players to sign a login message with `signPersonalMessage`. What fields must you bind into the message to stop cross-network and session replay?</summary>

Include the exact **website domain**, **network** (`testnet` vs. `mainnet`), **EVE Frontier tenant** (`stillness` vs. test tenant), **package/application identifier**, an **expiration timestamp**, and a **single-use server nonce** that is invalidated immediately after verification.

</details>

<details>
<summary>3. Before running `sui client publish` on a new Move package, what two Sui CLI commands should you always run first?</summary>

Run `sui client active-env` and `sui client active-address` to confirm you are deploying to the intended network (e.g., `testnet` rather than `mainnet`) with the intended environment-specific keypair.

</details>

## References

- Buterin, V. (2016) *EIP-155: Simple Replay Attack Protection*. Available at: [https://eips.ethereum.org/EIPS/eip-155](https://eips.ethereum.org/EIPS/eip-155) (Accessed: 29 November 2026).
- Logvinov, R. (2017) *EIP-712: Typed Structured Data Hashing and Signing*. Available at: [https://eips.ethereum.org/EIPS/eip-712](https://eips.ethereum.org/EIPS/eip-712) (Accessed: 29 November 2026).
- Mysten Labs (n.d.) *Intent Signing*. Available at: [https://docs.sui.io/develop/transactions/transaction-auth/intent-signing](https://docs.sui.io/develop/transactions/transaction-auth/intent-signing) (Accessed: 29 November 2026).
- OtterSec (n.d.) *Blockchain Security Audits and Research*. Available at: [https://osec.io/](https://osec.io/) (Accessed: 29 November 2026).
- Zellic (n.d.) *Security Research Blog*. Available at: [https://www.zellic.io/blog/](https://www.zellic.io/blog/) (Accessed: 29 November 2026).
