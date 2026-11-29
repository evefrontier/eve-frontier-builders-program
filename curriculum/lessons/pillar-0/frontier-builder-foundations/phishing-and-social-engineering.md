---
description: Spot mass phishing, targeted spear-phishing, fake airdrops, fake Web3 job offers, malicious Telegram bots, and ClickFix malware lures before you click.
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

## Fake Job Offers & Web3 Recruiter Scams

One of the highest-impact [spear-phishing](glossary:spear-phishing) campaigns targeting blockchain builders — tracked extensively by Palo Alto Networks Unit 42 (*Contagious Interview*), SlowMist, and FBI/CISA advisories — uses **fake Web3 job offers and technical interviews**.

Attackers create realistic recruiter or founder profiles on LinkedIn, X, Discord, or Telegram and reach out with lucrative remote roles ("Senior Sui/Move Engineer", "Web3 Game Builder", "Paid Protocol Advisor"). Once you engage, they steer you into one of three traps:

1. **Trojanized coding challenges:** You are asked to clone a GitHub or Bitbucket repository and run `npm install` or open it in VS Code to complete a "30-minute bug fix" or "live code review." Hidden inside a dependency, build script, or `.vscode/tasks.json` is an [infostealer](glossary:infostealer) that immediately sweeps browser wallets, session cookies, `.env` files, SSH keys, and `~/.sui/sui_config/sui.keystore`.
2. **Fake interview meeting apps & "camera/mic fix" lures:** You receive a link to a spoofed Zoom, Google Meet, or custom "company video interview" page. When you join, it displays a fake microphone or camera driver error and instructs you to download an "update" or paste a [ClickFix](glossary:clickfix) command.
3. **Fake payroll or onchain "verification" portals:** You are asked to connect a wallet or sign a message to "verify your developer history" or set up test compensation — triggering a wallet drainer or capturing credentials.

**How to protect yourself during job outreach:**
- Verify every recruiter independently through the company's **official careers page** or verified corporate domain — never trust links or calendars sent in cold DMs.
- Refuse custom meeting installers and never run terminal or driver "fixes" to join an interview call.
- Never clone, open in your IDE, or run `npm install` on an unsolicited interview repository on your main machine — inspect code on GitHub first, and if you ever run an untrusted test project, do it inside an isolated VM or disposable cloud workspace with zero personal credentials (Lesson 8).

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
<summary>3. A recruiter messages you after a hackathon praising your Smart Assembly build, offers a high-paying Web3 developer role, and sends a GitHub repo for a "quick coding test" plus a custom video-call link. How should you handle this safely?</summary>

Treat it as a potential **fake job offer / spear-phishing** campaign (such as *Contagious Interview*). Verify the role independently via the company's official website, refuse any custom meeting downloads or "camera/mic fix" commands, and never clone or run `npm install` on an untrusted coding-test repository on a workstation holding real wallets or credentials.

</details>

<details>
<summary>4. Why is clicking the top sponsored Google search result for a wallet or explorer risky?</summary>

Attackers buy search-engine ads for lookalike domains (typosquatting or Punycode domains) that rank above the real site. Always navigate to wallets, explorers, and official EVE Frontier portals using your own saved bookmarks rather than search ads or links in replies.

</details>

## References

- BleepingComputer (n.d.) *Security News: ClickFix Social Engineering Campaign Reporting*. Available at: [https://www.bleepingcomputer.com/news/security/](https://www.bleepingcomputer.com/news/security/) (Accessed: 29 November 2026).
- CISA (n.d.) *Recognize and Report Phishing*. Available at: [https://www.cisa.gov/secure-our-world/recognize-and-report-phishing](https://www.cisa.gov/secure-our-world/recognize-and-report-phishing) (Accessed: 29 November 2026).
- Palo Alto Networks Unit 42 (2023) *Hacking Employers and Seeking Employment: Two Job-Related Campaigns Bear Hallmarks of North Korean Threat Actors (Contagious Interview)*. Available at: [https://unit42.paloaltonetworks.com/two-campaigns-by-north-korea-bad-actors-target-job-hunters/](https://unit42.paloaltonetworks.com/two-campaigns-by-north-korea-bad-actors-target-job-hunters/) (Accessed: 29 November 2026).
- Scam Sniffer (n.d.) *Web3 Phishing and Drainer Scam Database*. Available at: [https://github.com/scamsniffer/scam-database](https://github.com/scamsniffer/scam-database) (Accessed: 29 November 2026).
- SlowMist (n.d.) *Blockchain Dark Forest Selfguard Handbook*. Available at: [https://github.com/slowmist/Blockchain-dark-forest-selfguard-handbook](https://github.com/slowmist/Blockchain-dark-forest-selfguard-handbook) (Accessed: 29 November 2026).
