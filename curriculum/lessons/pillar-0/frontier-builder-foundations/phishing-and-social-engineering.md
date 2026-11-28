---
description: Spot mass phishing, targeted spear-phishing, fake airdrops, malicious Telegram bots, and ClickFix malware lures before you click.
duration: 10 min
---

# Phishing, Spear-Phishing & Social Engineering Traps

Most onchain losses do not start with a zero-day cryptographic exploit. They start with a convincing message that rushes you into clicking a link, signing a transaction, or running a command before you stop to verify it.

## Phishing vs. Spear-Phishing

Understanding whether an attack is broadcast widely or tailored specifically to you helps you recognize why it feels convincing:

- **[Phishing](glossary:phishing)** casts a wide net. Attackers buy search-engine ads, reply under official X posts with lookalike handles, or blast DMs promising fake `$EVE` token airdrops, SUI or community token giveaways, free mints, or urgent wallet migrations. They only need a tiny percentage of targets to click.
- **[Spear-phishing](glossary:spear-phishing)** targets a specific person, tribe, or developer using real context scraped from GitHub, Discord, or hackathon submissions. Common Web3 spear-phishing lures include:
  - *"We loved your EVE Frontier build — here is a grant/sponsorship portal to claim funding."*
  - *"Can you test our new Smart Assembly dApp / review this private repo for a paid role?"*
  - *"We are recruiting Move developers — clone this repo to complete a quick coding challenge."*

Spear-phishing feels personal because the attacker actually read your public profile. Never treat familiarity with your work as proof of legitimacy.

## Fake Airdrops, Giveaways & Domain Spoofing

Fake token claims and giveaways remain one of the highest-volume Web3 scams tracked by SlowMist and Scam Sniffer. The pattern is consistent:

1. **Manufactured urgency:** *"Claim your `$EVE` airdrop or token allocation — window closes in 30 minutes!"*
2. **Lookalike domains:** Attackers register typosquatted domains (swapping `i` for `l`, adding `-claim`, `-app`, or `.xyz`), abuse lookalike Unicode characters (homograph/punycode domains), or buy sponsored search results that sit above the genuine site.
3. **The payload:** The cloned site prompts you to connect your wallet and sign a transaction that looks like a claim or verification — in reality, a [wallet drainer](glossary:wallet-drainer) that sweeps your coins and owned objects.

> **Verify before you click:** Never reach a wallet, claim portal, or dApp through a search ad, random X reply, or unsolicited DM. Bookmark official entry points such as `docs.evefrontier.com` and verify community apps through official directories like the EVE Frontier `dapp-index`.

## Telegram & Discord Invite Traps

Chat platforms are major distribution funnels for both drainers and malware:

- **Cloned communities:** Scammers invite you to Telegram groups or Discord servers that copy official branding, pin fake announcements, and populate channels with bot accounts praising a "claim" or "support" link.
- **Fake Telegram "Safeguard" verification bots:** Security labs including SlowMist and Scam Sniffer have repeatedly documented campaigns using counterfeit Telegram verification bots (mimicking legitimate bots like Safeguard). After joining a group — often via a fake podcast invite, trading channel, or project link — the bot instructs you to "verify you are human" by running a pasted script or authorizing a malicious login.

## The "ClickFix" Attack Pattern

One of the fastest-growing malware delivery techniques tracked by CISA, Check Point Research, SlowMist, and BleepingComputer across 2025–2026 is **[ClickFix](glossary:clickfix)**.

Instead of relying on a browser exploit, ClickFix tricks *you* into infecting your own machine:

```mermaid
sequenceDiagram
    participant Victim
    participant FakeSite as "Fake Verification / Error Page"
    participant Host as "Victim OS (Run Dialog / Terminal)"
    participant Attacker

    Victim->>FakeSite: Clicks fake airdrop, CAPTCHA, or support link
    FakeSite-->>Victim: Copies malicious command to clipboard & shows "Fix / Verify" steps
    Victim->>Host: Opens Win+R or Terminal, pastes & runs command
    Host->>Attacker: Downloads & executes Infostealer / RAT
    Host-->>Attacker: Exfiltrates browser sessions, Discord tokens & crypto keystores
```

Typical ClickFix disguises include:
- A fake Cloudflare or CAPTCHA check saying *"Press `Win + R`, press `Ctrl + V`, and hit Enter to verify you are human."*
- A fake wallet, browser, or Discord "sync error" instructing you to run a PowerShell, `curl | bash`, or `osascript` command to repair it.
- A fake "diagnostic script" that asks you to open browser DevTools (`F12`) and paste JavaScript into the Console.

**The Golden Rule:** *No legitimate website, CAPTCHA, Discord server, Telegram bot, or support agent will ever ask you to paste a command into Windows Run, a terminal, or your browser's DevTools console.* If a page asks you to do this, close the tab immediately.

## Practical Daily Habits

- **Bookmark canonical URLs** for official EVE Frontier documentation, portals, and explorers — type or use bookmarks rather than clicking links from ads or DMs.
- **Treat urgency as a red flag.** Scammers rely on artificial countdowns and fear ("your account will be suspended", "snapshot closes in 10 minutes") to bypass critical thinking.
- **Disable unsolicited DMs** from shared servers on Discord and restrict who can add you to groups on Telegram.
- **Add a second layer in the browser:** Reputable Web3 anti-phishing extensions (such as Scam Sniffer or built-in wallet domain protection) catch many newly minted drainer domains before the page even renders — though never rely on any extension as your sole defense.
- **Never run commands from untrusted web pages or chat bots** — and never clone and run "interview test" repos on your main workstation (covered in Lessons 7 and 8).

## Check Your Understanding

<details>
<summary>1. You see an urgent reply under an official X post announcing a "30-minute `$EVE` airdrop claim" with a link to a claim site. What should you do first?</summary>

Do not click the link. Close or ignore the reply, open your own bookmarked official EVE Frontier site or verified announcement channels, and check whether any legitimate claim actually exists. Artificial urgency paired with external claim links is the signature pattern of a wallet-drainer campaign.

</details>

<details>
<summary>2. A verification page or Telegram Safeguard bot tells you a CAPTCHA failed and instructs you to press `Win + R` (or open your terminal) and paste a short command to "verify you are human." What kind of attack is this?</summary>

This is a **ClickFix** attack designed to trick you into installing an infostealer or remote access trojan yourself. Close the tab or bot immediately — no legitimate website, CAPTCHA, or chat bot will ever ask you to paste commands into Windows Run, a terminal, or browser DevTools.

</details>

<details>
<summary>3. Someone DMs you after a hackathon praising your specific Smart Assembly build and sends a private GitHub repo to "review for a paid grant." Why is this risky even though they know details about your work?</summary>

This is classic **spear-phishing**. Attackers scrape public GitHub profiles, Discord channels, and hackathon pages to build personal trust, then send trojanized repositories or fake portals that steal keys when cloned or installed. Always verify the sender independently and never install or run untrusted repos on a machine holding real wallets or credentials.

</details>

## References

- CISA, *Recognizing and Reporting Phishing & Social Engineering Guidance*
- SlowMist, *Blockchain Dark Forest Selfguard Handbook* and Telegram Fake Safeguard Malware Advisories
- Scam Sniffer, *Web3 Phishing & Drainer Threat Reports*
- BleepingComputer, *ClickFix Social Engineering Campaign Reporting*
