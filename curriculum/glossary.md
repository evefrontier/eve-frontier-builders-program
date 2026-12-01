# Glossary

## B

### Builder

*Game & economy*

A player who makes things for the Frontier beyond flying in it: structures, the code that runs them, or tools and sites for other players.

## C

### Capability

*Sui & Move · also: capability pattern, AdminCap, OwnerCap*

A Sui Move access control pattern where permission to perform an action is represented by an owned object. Passing a capability struct (such as an `AdminCap` or Frontier's `OwnerCap`) into a function cryptographically proves the caller has authority to execute privileged operations.

[Read more in the Move Book Docs →](https://move-book.com/programmability/capability)

### ClickFix

*dApps & tools, Wallet & identity*

A social engineering attack that displays a fake error, CAPTCHA, or verification dialog and instructs the user to copy and paste a malicious command into their terminal or Run dialog. Executing the pasted command silently installs infostealers or remote access malware on the victim's machine.

### Clock

*Sui & Move · also: sui::clock::Clock*

A singleton shared object on Sui (`0x6`) that provides access to the current network timestamp in milliseconds. Move smart contracts use it to enforce time-dependent logic, such as cooldowns, auction deadlines, and resource regeneration.

[Read more in the Sui Docs →](https://docs.sui.io/references/framework/sui-framework/clock)

### Coin

*Sui & Move, Game & economy · also: sui::coin::Coin*

The standard Sui fungible token type (`sui::coin::Coin<T>`) representing a specific balance of a coin type `T`. It provides built-in primitives for splitting, merging, transferring, and managing token supply with a `TreasuryCap`.

[Read more in the Sui Docs →](https://docs.sui.io/standards/coin)

### Continuous Delivery

*dApps & tools · also: CD*

A software engineering practice where code changes are automatically built, tested, and prepared for release to production. Ensures that applications and smart contract packages can be reliably deployed at any time.

### Continuous Integration

*dApps & tools · also: CI*

A software development practice where developers frequently merge code changes into a shared repository, triggering automated builds and tests. Catches integration errors and regressions early before code is merged or published.

### Credential Stuffing

*Wallet & identity*

An automated attack that tests username and password pairs leaked from previous data breaches across other websites and services. It succeeds whenever users reuse the same password on multiple accounts.

## D

### dApp

*dApps & tools, Smart Assemblies · also: decentralized application, decentralized app*

A decentralized application built to interact with EVE Frontier onchain state and Smart Assemblies. Runs frontend code communicating with Sui to manage smart storage, trade assets, or trigger custom in-game behavior.

### Devnet

*Sui & Move*

A Sui test network intended for early-stage development and experimentation. It is wiped and reset frequently, typically with 1-hour epochs, making it unsuitable for persistent deployments.

[Read more in the Sui Docs →](https://docs.sui.io/develop/sui-architecture/networks)

## E

### Ed25519

*Sui & Move*

A high-performance elliptic curve signature scheme using Curve25519. It is the default signing scheme on Sui for user accounts and transactions, offering fast verification and compact signatures verified natively onchain via `sui::ed25519`.

[Read more in the Sui Docs →](https://docs.sui.io/develop/cryptography/signing)

### Entity

*Smart Assemblies, Sui & Move*

An onchain representation of an in-game character or structure in EVE Frontier world contracts. Components and actions attach to it as dynamic fields, allowing dynamic behavior extensions without altering the underlying Move type.

### Epoch

*Sui & Move*

A fixed period of about 24 hours on Sui during which the set of validators, and the reference gas price, stays the same. When an epoch ends, the network moves to the next one, updating validators, staking rewards and gas pricing.

[Read more in the Sui Docs →](https://docs.sui.io/develop/sui-architecture/epochs)

### Equivocation

*Sui & Move*

Giving conflicting information for the same message or state, such as inconsistent or duplicate voting by a validator, or submitting competing transactions that spend the same version of an owned object (which locks the object until the next epoch).

[Read more in the Sui Docs →](https://docs.sui.io/references/sui-glossary#equivocation)

### EVE Vault

*Wallet & identity, dApps & tools*

The official standalone wallet client for EVE Frontier. It integrates zkLogin and local key custody to let players manage assets, authenticate sessions, and sign transactions in the Frontier ecosystem.

### Event

*Sui & Move, dApps & tools · also: Move event, emit*

An onchain notification emitted by a Move function using `sui::event::emit` to signal that an action or state change occurred. Events do not persist in Move object storage, but are indexed and queried offchain by frontends, explorers, and indexers.

[Read more in the Sui Docs →](https://docs.sui.io/develop/accessing-data/using-events)

## F

### Feral Data

*Game & economy, Smart Assemblies*

A core in-game digital resource and micro-currency in EVE Frontier. Used extensively by pilots to pay for Smart Assembly services, such as purchasing goods from storage unit vending machines or paying gate transit fees.

### FIDO2

*Wallet & identity*

A set of open authentication standards (combining WebAuthn and CTAP) that enable passwordless and phishing-resistant multi-factor authentication using hardware security keys or passkeys. Because credentials are cryptographically bound to the exact website domain, FIDO2 prevents real-time phishing proxies from replaying logins on lookalike sites.

[Read more in the FIDO Alliance Docs →](https://fidoalliance.org/fido2/)

### Finality

*Sui & Move*

The point at which a transaction is permanently committed onchain and cannot be reversed, altered, or undone. On Sui, validators typically reach finality in under a second, so signed actions such as transfers, capability handoffs, or package upgrades take effect permanently almost immediately.

[Read more in the Sui Docs →](https://docs.sui.io/references/sui-glossary#finality)

### Frontier Flow

*dApps & tools, Smart Assemblies*

A low-code visual builder for EVE Frontier that lets creators configure Smart Assembly rules and behavior by connecting logic nodes. It compiles visual workflows directly into verified Move code that can be deployed to Smart Storage Units and gates without writing smart contracts from scratch.

### Fuel

*Game & economy, Smart Assemblies · also: assembly fuel*

The operational energy resource required by Smart Assemblies to maintain power and remain active in space. If an assembly runs out of fuel, its defenses, gates, or storage services shut down until replenished.

## G

### Gas

*Sui & Move · also: gas fee, gas budget*

The computational and storage fee paid in SUI to execute transactions and store objects onchain. Every transaction specifies a gas budget, and unspent computational gas is refunded while storage fees enter the Sui storage fund.

[Read more in the Sui Docs →](https://docs.sui.io/concepts/tokenomics/gas-in-sui)

### GraphQL

*Sui & Move, dApps & tools*

A query language and schema-driven RPC service used in Sui to fetch structured blockchain data. Replaces legacy JSON-RPC with granular, typed queries that let frontends and indexers request exactly the fields and nested objects they need in a single call.

[Read more in the Sui Docs →](https://docs.sui.io/develop/accessing-data/graphql/query-with-graphql)

### Groth16

*Sui & Move*

A pairing-based zero-knowledge proof system (zk-SNARK) with succinct proof sizes and fast verification times. Sui provides Move native APIs to verify Groth16 proofs onchain over BN254 and BLS12-381 curves.

[Read more in the Sui Docs →](https://docs.sui.io/develop/cryptography/groth16)

### gRPC

*Sui & Move, dApps & tools*

A high-performance remote procedure call framework powered by Protocol Buffers and HTTP/2. In Sui, it provides low-latency, streaming access to real-time network events, transactions, and state changes for custom indexers and full-node operators.

[Read more in the Sui Docs →](https://docs.sui.io/develop/accessing-data/grpc/what-is-grpc)

### gVisor

*dApps & tools*

An open-source user-space application kernel (`runsc`) that intercepts container system calls before they reach the host Linux kernel. Running builds, dependencies, or AI coding agents inside gVisor-backed containers adds kernel-level isolation against container escapes.

## H

### Hot Potato

*Sui & Move · also: hot potato pattern*

A Move struct with no abilities (`has key`, `store`, `copy`, or `drop`). Because it cannot be dropped, stored, or transferred, it must be consumed by a matching function within the same transaction, guaranteeing that multi-step workflows like flash loans complete atomically.

## I

### Indexer

*Sui & Move, dApps & tools*

A component that maintains a searchable index of objects and transactions within its scope. Part of the broader Sui architecture, with community and application-specific implementations in EVE Frontier such as Ocky's Frontier Indexer.

[Read more in the Sui Docs →](https://docs.sui.io/develop/accessing-data/custom-indexer/custom-indexers)

### Infostealer

*Wallet & identity, dApps & tools*

Malware designed to silently harvest credentials, browser session cookies, Discord tokens, SSH keys, environment files, and local crypto keystores from a compromised machine. Exfiltrated data is often used immediately to drain wallets and hijack developer accounts.

### Intent Signing

*Sui & Move, Wallet & identity*

A Sui cryptographic standard that wraps every signed payload in an `IntentMessage` containing scope, version, and application metadata before hashing and signing. Separating scopes prevents an offchain personal message signature from being replayed as an executable onchain transaction.

## K

### Killmail

*Game & economy, dApps & tools · also: killboard, proof of destruction*

An immutable record generated when a ship or structure is destroyed in EVE Frontier. Contains verifiable combat telemetry including the victim, final blow attacker, location, damage dealt, and items dropped or lost, powering community killboards and bounties.

## L

### Localnet

*Sui & Move, dApps & tools · also: local network*

A local, single-validator Sui network instance running on a developer's machine (e.g. via `sui start`). Provides instantaneous transaction finality and free local gas tokens for rapid testing and smart contract debugging.

[Read more in the Sui Docs →](https://docs.sui.io/getting-started/onboarding/local-network)

### Low-code

*dApps & tools · also: low-code platform*

A visual approach to software development that minimizes manual programming through graphical interfaces, pre-built components, and drag-and-drop connectors while allowing developers to add custom code when needed. In EVE Frontier, tools like Frontier Flow provide a low-code environment to configure Smart Assembly logic and generate Move smart contracts visually.

### LUX

*Game & economy · also: LUX token*

The primary macroeconomic currency of EVE Frontier. Used for high-value trade, market settlement, ship acquisition, and large-scale industrial transactions across the Frontier universe.

## M

### Mainnet

*Sui & Move*

The primary production Sui blockchain network where transactions incur real financial value and state persists permanently across real validator nodes.

[Read more in the Sui Docs →](https://docs.sui.io/develop/sui-architecture/networks)

### MFA

*Wallet & identity · also: 2FA, multi-factor authentication*

An authentication method requiring two or more independent proofs of identity, such as a password combined with a hardware security key or authenticator app. Phishing-resistant MFA using FIDO2 or passkeys cryptographically binds logins to the real domain.

### Multisig

*Wallet & identity, Sui & Move · also: multi-signature, multi-sig*

An account configuration that requires a threshold of independent signers (such as 2-of-3) to authorize a transaction before it executes. On Sui, native multisig accounts protect high-value treasuries and privileged objects like `UpgradeCap` from single-device compromise.

[Read more in the Sui Docs →](https://docs.sui.io/develop/transactions/transaction-auth/multisig)

### MVR

*Sui & Move, dApps & tools · also: Move Registry*

The Move Registry on Sui: an onchain registry that gives published Move packages human-readable names, so dApps and tools can find a package by name and resolve it to its address and version.

[Read more in the Sui Docs →](https://docs.sui.io/sui-stack/mvr/move-registry)

### Mysticeti

*Sui & Move · also: consensus*

Sui's DAG-based Byzantine Fault Tolerant (BFT) consensus protocol. It orders transactions involving shared objects in as few as three message rounds, achieving sub-second commit latency without requiring consensus on single-owner transactions.

[Read more in the Sui Docs →](https://docs.sui.io/concepts/sui-architecture/consensus)

## N

### Nautilus

*Sui & Move, dApps & tools*

A framework and ecosystem toolkit for verifiable offchain computing and oracle services on Sui. Leverages Trusted Execution Environments (TEEs) to execute complex, gas-intensive logic offchain and attest cryptographic results back onchain.

[Read more in the Sui Docs →](https://docs.sui.io/sui-stack/nautilus/nautilus-overview)

### No-code

*dApps & tools · also: no-code platform*

A visual development and automation approach that enables users to design applications, databases, and automated workflows entirely through graphical interfaces and configuration forms without writing any code. Unlike low-code tools that support custom scripting, no-code platforms (such as Zapier, Make, Airtable, or the codeless visual builders within tools like Power Automate and n8n) are designed for non-programmers to assemble complete solutions using modular blocks.

## O

### Object Registry

*Smart Assemblies, Sui & Move · also: ObjectRegistry*

A core shared registry in EVE Frontier world contracts that deterministically maps in-game entity keys (`id + tenant`) to onchain derived object IDs, ensuring each game asset has exactly one canonical address on Sui.

### OIDC

*Wallet & identity · also: OpenID Connect*

An identity authentication standard built on OAuth 2.0 that allows third-party applications to verify user identity via identity providers like Google or Apple. Used extensively in Sui and EVE Frontier to power zkLogin without exposing user credentials.

## P

### Package

*Sui & Move · also: Move package*

The fundamental deployment unit of smart contract code on Sui, consisting of a set of Move modules defined in a `Move.toml` project. When compiled and published, a package becomes an immutable onchain object with a unique package ID.

[Read more in the Sui Docs →](https://docs.sui.io/develop/write-move/package-overview)

### Passkey

*Wallet & identity*

A phishing-resistant cryptographic login credential built on FIDO2 and WebAuthn standards and stored in a hardware security key, device enclave, or password manager. Because the browser binds each signature to the exact website domain, passkeys refuse to sign in on lookalike phishing sites.

### Password Spraying

*Wallet & identity*

An automated attack that tries a small set of common passwords across many user accounts rather than guessing many passwords against one account. Spreading attempts across accounts lets attackers evade standard account-lockout thresholds.

### Phishing

*Wallet & identity*

A social engineering attack that impersonates a trusted service, project, or person to trick victims into revealing credentials, signing malicious transactions, or running malware. Common Web3 lures include fake airdrops, cloned claim portals, and spoofed support messages.

### Private Key

*Wallet & identity, Sui & Move · also: secret key*

A secret cryptographic key used to authorize transactions and prove ownership of onchain assets. While traditional crypto accounts require users to safeguard raw private keys directly, EVE Frontier predominantly uses zkLogin with OIDC, abstracting private key management behind standard OAuth logins.

### Programmable Transaction Block

*Sui & Move · also: PTB*

A sequence of commands executed together in a single atomic transaction on Sui. Outputs from earlier commands can feed into later ones, allowing developers to chain operations and manage objects or coins without deploying a dedicated smart contract.

[Read more in the Sui Docs →](https://docs.sui.io/develop/transactions/ptbs/prog-txn-blocks)

## R

### Replay Attack

*Sui & Move, Wallet & identity*

An attack in which a valid cryptographic signature captured from one context, such as a testnet app or earlier session, is maliciously resubmitted in another context where the same key holds authority. Preventing replay requires binding signatures to specific objects, nonces, networks, and application domains.

## S

### Sandbox

*dApps & tools*

An isolated execution environment that restricts what files, environment variables, network endpoints, and system calls a process can access. Sandboxing untrusted repositories, package installs, and AI coding agents limits the blast radius if malicious code runs.

### Seal

*Sui & Move, dApps & tools*

A decentralized secrets management service on Sui. Data is encrypted under an access policy written onchain, and a set of key servers release the decryption keys only to callers the policy allows.

[Read more in the Sui Docs →](https://docs.sui.io/sui-stack/seal/sui-stack-seal)

### Secp256k1

*Sui & Move*

The Koblitz elliptic curve signature algorithm popularized by Bitcoin and Ethereum. Sui natively supports both recoverable and non-recoverable Secp256k1 signature verification in Move via `sui::ecdsa_k1`, enabling compatibility with EVM wallets and keys.

[Read more in the Sui Docs →](https://docs.sui.io/develop/cryptography/signing)

### Secp256r1

*Sui & Move · also: NIST P-256*

A NIST-standardized elliptic curve signature scheme widely implemented in modern hardware security modules, Apple Secure Enclave, Android Keystore, and WebAuthn/passkeys. Sui verifies Secp256r1 onchain via `sui::ecdsa_r1`, allowing passkeys to sign transactions directly.

[Read more in the Sui Docs →](https://docs.sui.io/develop/cryptography/signing)

### Shared Object

*Sui & Move*

A mutable onchain object accessible by any transaction or caller rather than owned by a single address. Modifying shared objects requires ordering through Sui's global consensus layer to sequence competing interactions.

[Read more in the Sui Docs →](https://docs.sui.io/develop/objects/object-ownership/shared)

### Spear-Phishing

*Wallet & identity*

A targeted phishing attack tailored to a specific person, tribe, or developer using researched context such as their projects, social profiles, or recent activity. In Web3, spear-phishing often arrives as fake job interviews, grant offers, or requests to review a trojanized code repository.

### Sponsorship

*Sui & Move, Wallet & identity · also: sponsored transaction*

A mechanism where a sponsor account pays the gas fees for another user's transaction. Enables onboarding users and subsidizing player interactions without requiring them to hold native SUI tokens first.

[Read more in the Sui Docs →](https://docs.sui.io/develop/transaction-payment/sponsor-txn)

### Static Site Generation

*dApps & tools · also: SSG, static generation*

A web development build method where HTML, JavaScript, and CSS assets are pre-rendered at build time rather than dynamically on each request. Produces fast, secure, and cacheable sites easily hosted on CDNs or decentralized storage like Walrus Sites.

### Sui CLI

*dApps & tools, Sui & Move · also: sui client*

The primary command-line toolsuite for developers building on Sui. Used to compile Move packages (`sui move build`), run unit tests (`sui move test`), publish contracts, manage keys, and execute programmable transaction blocks.

[Read more in the Sui Docs →](https://docs.sui.io/references/cli)

### SuiScan

*dApps & tools*

A community-popular block explorer and analytics platform for the Sui network, providing detailed views into transactions, packages, object states, validators, and metrics across mainnet and testnets.

### SuiVision

*dApps & tools*

A comprehensive Sui blockchain explorer and analytics dashboard that tracks onchain activity, token transfers, package source code, and DeFi protocol statistics.

### Supply Chain Attack

*dApps & tools*

An attack that compromises an upstream dependency, package registry maintainer, build pipeline, or developer tool so malicious code reaches downstream users automatically. In JavaScript and Web3 ecosystems, attackers frequently abuse npm install scripts to steal keys and inject wallet drainers.

## T

### Tenant

*Game & economy, Sui & Move*

An isolated environment or server namespace within EVE Frontier world contracts, combined with an in-game ID to uniquely scope entities and registries. The primary live game tenant is `stillness`.

### Testnet

*Sui & Move*

The primary public testing network for Sui that mirrors mainnet topology and features. Maintained with stable validator sets and free testnet faucet tokens to validate applications and smart contracts before mainnet launch.

[Read more in the Sui Docs →](https://docs.sui.io/develop/sui-architecture/networks)

### Transaction Digest

*Sui & Move, dApps & tools · also: txn digest, digest*

A 32-byte Base58 cryptographic hash that uniquely identifies an executed transaction on Sui. Used by dApps, explorers, and indexers to look up transaction effects, gas costs, and emitted events.

[Read more in the Sui Docs →](https://docs.sui.io/references/sui-glossary#transaction-digest)

### Tribe

*Game & economy · also: corporation, alliance*

A player-run organization and alliance structure in EVE Frontier. Smart Assemblies frequently check tribal membership onchain to grant free gate transit, shared storage unit access, and coordinated turret defense permissions.

### Typed Witness

*Sui & Move · also: witness, witness pattern*

A Move design pattern where a function requires an instance of an ephemeral struct to prove authority or type ownership. Because only the module defining a struct can instantiate it, passing a witness confirms that the caller operates with that module's permission.

## U

### UpgradeCap

*Sui & Move · also: upgrade capability, package upgrade*

An owned capability object minted when a Move package is first published to Sui. Passing the `UpgradeCap` authorizes publishing upgraded code while preserving the package's existing onchain state and address linkage.

[Read more in the Sui Docs →](https://docs.sui.io/develop/publish-upgrade-packages/upgrade)

## V

### Validator

*Sui & Move*

A node operator securing the Sui network by verifying transactions, voting on certificates, and participating in consensus. Unlike continuous miners, Sui validators are invoked directly by incoming transactions and certificates.

[Read more in the Sui Docs →](https://docs.sui.io/references/sui-glossary#validator)

### Verifiable Random Function

*Sui & Move · also: VRF*

A cryptographic primitive that generates unpredictable random outputs along with a proof of correctness that anyone can verify. Used in gaming and onchain logic (such as ECVRF in Sui) to ensure provably fair randomness.

[Read more in the Sui Docs →](https://docs.sui.io/develop/cryptography/ecvrf)

## W

### Wallet

*Wallet & identity, dApps & tools · also: crypto wallet*

Software or hardware that manages cryptographic keys, displays balances, and signs transactions to interact with blockchain networks and dApps.

[Read more in the Sui Docs →](https://docs.sui.io/onchain-finance/asset-custody/wallets/what-is-a-wallet)

### Wallet Drainer

*Wallet & identity, dApps & tools · also: drainer*

A malicious smart contract or phishing script designed to trick users into signing transactions that transfer their coins, NFTs, or authority away to an attacker.

### Walrus

*Sui & Move, dApps & tools · also: Walrus Protocol, Walrus Sites*

A decentralized blob storage protocol and network optimized for large binary data and media files, coordinated by smart contracts on Sui. Often paired with Walrus Sites to host decentralized web applications directly from onchain references.

[Read more in the Sui Docs →](https://docs.sui.io/sui-stack/walrus/sui-stack-walrus)

### World Contracts

*Smart Assemblies, Sui & Move*

The core smart contracts deployed on Sui that define the rules, objects, and physics of EVE Frontier. Maintained by Fenris Creations, they provide the baseline types and extension points that builder applications build upon.

## Z

### zkLogin

*Wallet & identity*

A Sui sign-in that turns an ordinary account login into a blockchain identity, so players can act onchain without setting up a wallet first.

[Read more in the Sui Docs →](https://docs.sui.io/sui-stack/zklogin-integration/zklogin)
