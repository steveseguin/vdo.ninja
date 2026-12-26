---
description: How SKINDEEP.AI INC. handles information when you use VDO.Ninja and how to make a privacy request.
---

# VDO.Ninja Privacy Policy

**Revised and effective December 25, 2026**\
Previous version dated December 24, 2026

This update corrects the operator's name and clarifies when we give notice and obtain consent for changes to this policy.

**SKINDEEP.AI INC.**, doing business as **NINJAFY TOOLS** in Ontario, Canada, operates the official VDO.Ninja website and the connection and relay services we provide. In this policy, "we", "us" and "our" refer to SKINDEEP.AI INC.

VDO.Ninja connects people directly for real-time video, audio and text. This policy explains what we and our providers process, why and how you can exercise your privacy rights. See our [Terms of Service](vdo.ninja-terms-of-service.md) for the terms governing use of our services.

***

### 1) What we don’t store by default

* **No call content storage.** We do **not** store your video, audio, or text content after a session ends.
* **No tracking ads/cookies.** We don’t use tracking cookies for advertising.

***

### 2) What is naturally exposed in P2P calls

* **Your IP address and basic device/network info** can be visible to **the peers you connect with**. That’s how P2P works.
  * You may use a **VPN** or force a **relay (TURN/SFU)** path to reduce exposure (trade-off: performance/latency).

***

### 3) What we (and our providers) may process

**Operational metadata (minimal by design):**

* **Connection diagnostics** (timestamps, error codes), **IP address**, **User-Agent/browser details**, **room name or token** used, and **optional pre-check test results**.
* **Why:** to set up/maintain connections, fight abuse (rate-limit/anti-flood), run speed tests you trigger, and comply with law when required.

**Quality of Service (QoS) analytics (opt-out available):**

* **Where collected:** VDO.Ninja sends automatic connection quality reports only from pages running on **vdo.ninja**.
* We collect **anonymized connection analytics** to monitor service health and improve reliability. This includes:
  * **Session metadata:** duration, connection type (publisher/viewer/director), success/failure status
  * **Technical details:** browser type, platform (desktop/mobile/tablet), transport type (P2P/TURN/SFU)
  * **Performance metrics:** packet loss, round-trip time, jitter, bitrate (aggregate statistics)
  * **Media info:** video/audio codec, resolution
  * **Server hostnames:** only for **official VDO.Ninja TURN and Meshcast servers**; custom/private servers are recorded as "private" (no hostname captured)
  * **Sanitized errors:** error messages with sensitive data (room IDs, passwords, IPs) removed
* Connection quality reports contain no room names, stream IDs, passwords, tokens, IP addresses or call content.
* **Why:** to identify connection issues, optimize server infrastructure, and improve service reliability.
* **Retention:** Connection quality reports and diagnostic records are scheduled for deletion during daily cleanup once they are more than seven days old.
* **Opt-out:** Add `&qos=0` to your URL to disable QoS reporting entirely.

**Cloudflare (reverse proxy / DDoS & bot protection):**

* We front the site and some endpoints with **Cloudflare**. Cloudflare **automatically** receives and logs:
  * **IP address** and **approximate location** (country/region)
  * **Full request URL (including query parameters)**, headers, and **referrer**
  * **User-Agent** / device details; TLS/network metadata
  * Derived security signals and **security cookies/tokens** (to separate humans from bots)
* **Important:** **We do not control Cloudflare’s independent logs or retention.** Cloudflare may process this data on infrastructure **outside your country** to deliver security and performance. If you object to Cloudflare processing, please don’t use the Service.

**TURN/SFU/STUN & hosting:**

* **TURN** relays encrypted media when direct P2P is blocked (state is typically **ephemeral**).
* **SFU / Meshcast** forwards media for multi-party/broadcast; **not E2EE by default** and **server-side recording is technically possible**.
* **STUN** (e.g., Google STUN or Cloudflare STUN) helps discover paths through NAT; it exposes your IP/port to that STUN service.
* Some infrastructure may run on providers like **Google Cloud** or other reputable hosts (they process operational data to run their services).

**Optional sign-in / integrations (only if you enable them):**

* If you connect **YouTube, Discord, Google Drive, Dropbox, etc.**, those services may share identifiers/permissions with us **only to enable that feature**. Their policies apply to their use of data.
* **Invite.cam** and other companions may store their own sign-in details/settings under their own policies.

**Mobile app & credentials:**

* Native apps may store **stream IDs, passwords, room names, and settings locally**; credentials may be cached locally and expire. Uninstalling the app removes local data.

***

### 4) Cookies & local storage

* We don’t use tracking cookies.
* We use **local storage** for **preferences** (e.g., camera/mic). Clear it in **Settings** or via your browser’s “Clear site data.”

***

### 5) Recording & security realities

* **WebRTC encryption:** Media is encrypted in transit.
* **SFU/Meshcast:** Not E2EE by default; a server could record.
* **Anyone can record:** Viewers/participants can record locally (OBS/system tools) without notifying others.
* **Built-in features:** If you enable recording/upload, content may be saved to a cloud you select (their policies apply).
* When transcription is enabled, your browser may send audio to an external speech recognition service. Directors who enable transcript logging may store transcripts locally for recovery. Recovery expires 48 hours after the last entry, with expired data removed during subsequent cleanup. Saved or exported copies may remain longer under the director's control.

***

### 6) Retention

* **Routine ops data:** typically **7–30 days**.
* **QoS analytics:** Connection quality reports and diagnostic records are scheduled for deletion during daily cleanup once they are more than seven days old.
* **Pre-check test results:** typically **\~7 days**.
* **Incident/legal holds:** If there's a lawful request or a safety report, we may preserve **relevant** logs for the legally required period (e.g., up to **1 year** for certain child-safety matters).
* **Cloudflare:** keeps its **own** security logs per its policies (we don't control that).

We don't keep more than we need.

***

### 7) Deletion & your controls

* **No user accounts** → little to delete. We generally don’t maintain profiles.
* **Web:** Clear preferences in **Settings** or via your browser’s site-data controls.
* **Mobile:** Clear/override settings in-app; uninstalling deletes local app data.
* **Newly added or experimental features:** Please ask us if not yet covered here.
* **Ask us.** You can request access to, correction of or deletion of information we hold about you, or object to how we use it. We may need to verify your request. We handle requests under applicable law. You may also raise a concern with the applicable privacy regulator.

***

### 8) International transfers

We and our providers, including Cloudflare and hosting providers, may process IP addresses, URLs and diagnostics **outside your province, state or country** for security and performance. That information may be subject to local laws and lawful access by authorities there.

***

### 9) Legal bases (EEA/UK, if applicable)

We rely on:

* **Contract necessity** (to provide features you request), and
* **Legitimate interests** (security, DDoS/bot mitigation, abuse prevention, reliability, and product improvement).

***

### 10) Children’s privacy

The Service is intended for individuals **16+** and is **not** directed to children under 16. If you believe a minor has used the Service or provided data, contact us and we’ll take appropriate steps.

***

### 11) Safety & reporting (important)

* **Do not send us illegal media** (e.g., CSAM). If you have such evidence, report it to your **national child-safety hotline** (e.g., **Cybertip.ca** in Canada, **NCMEC CyberTipline** in the U.S.) and send us the **report number** with a plain description (room name, timestamps, screen names).
* We may disable links we control, block IPs/ranges/ASNs, **preserve relevant logs**, and **report** suspected child exploitation to hotlines/authorities.
* We do **not** proactively monitor communications.

***

### 12) Self-hosting

Unless fully reconfigured, a self-hosted copy may still use **official handshake/relay infrastructure** by default. If you self-host for public use, you’re responsible for **securing** your deployment and setting your own privacy/abuse processes.

***

### 13) Security

We use reasonable technical and organizational measures (TLS, Cloudflare DDoS/bot protections, minimal retention). No system is perfectly secure. Use strong room tokens, share links carefully, and consider VPN/relay trade-offs.

***

### 14) Changes to this policy

We may update this policy from time to time. The latest revision date will appear here. We will provide notice and obtain consent where required by applicable law.

***

### 15) Contact

Steve Seguin, privacy contact for SKINDEEP.AI INC., Ontario, Canada\
Privacy questions/requests: [**steve@seguin.email**](mailto:steve@seguin.email)\
Abuse & child-safety reports: [**steve@seguin.email**](mailto:steve@seguin.email) (plain description only; **no illegal media**)\
Copyright notices: [**steve@seguin.email**](mailto:steve@seguin.email)

***

#### One-line summary

We don't store your call content. **Cloudflare** fronts our site and logs request data (including **IP** and **full URLs with query parameters**) for security and performance. We collect **anonymized QoS analytics** (no IPs, room names, or content) from pages running on **vdo.ninja** to monitor service health. We keep only minimal operational logs and may preserve incident-related data when legally required.
