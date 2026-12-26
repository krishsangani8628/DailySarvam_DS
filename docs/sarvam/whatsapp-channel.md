# WhatsApp as a channel for DailySarvam
Date: 2026-12-26 · Research note · Budget: ₹0 · Context: DailySarvam is a vanilla HTML/CSS/JS PWA (Supabase + Vercel + Sarvam APIs) that today only opens a `wa.me` link from `showFollowup` in `js/app.js`.

## Bottom line
Stay on the PWA + `wa.me` share links for now. The WhatsApp Business Platform is a later option, and only once someone will pay per message and run a webhook. Competitors on WhatsApp (ORA, Kalki, A Wise Home) are not a reason to spend money we do not have.

## What the WhatsApp Business Platform needs
- **Meta business portfolio** (formerly Business Manager) in the company's legal name, with one person holding full control.
- **Business verification** — legal name, address, phone and an HTTPS website. Not required to start, but unlocks 20 numbers, 6,000 templates and higher messaging limits; Meta says a decision "may take up to 14 business days".
- **A phone number** owned by the business, with country and area code, able to receive an SMS or voice code, and not currently active on WhatsApp (a number on the WhatsApp Business app can move via coexistence).
- **A payment method** on the Messaging account in Meta's Billing Hub.
- **Approved message templates** (marketing / utility / authentication) — the only way to message someone outside the 24-hour customer service window; auto-reviewed, typically minutes to hours — plus a display name Meta reviews, and a Meta app (direct) or a Business Solution Provider (indirect). There is no approval queue to "unlock the API"; the time goes into verification and the number.

## Pricing (changes landed 1 October 2026)
- Meta charges **per delivered message**, business → user, since 1 July 2025; conversation-based pricing is deprecated. Inbound user messages are free.
- Non-template ("service") messages are allowed only inside an open 24-hour customer service window, opened by the user's last message.
- Since 1 October 2026 service messages are charged too: **1,000 free service messages per business phone number per month**, no rollover, then per-message. Utility templates inside the window also became chargeable.
- India list rates reported by third parties from Meta's INR card (INR per delivered message, before tax): marketing ≈ ₹0.8631, utility ≈ ₹0.1150, authentication ≈ ₹0.1150, service ≈ ₹0.1150. **Unverified** — not confirmed against Meta's own downloadable INR card for this note. Tax/GST and provider markups are additional and **unverified**.

## wa.me link (what DailySarvam uses today)
- Format: `https://wa.me/<number>?text=<urlencoded text>`. No account, no API key, no approval, no server, no cost.
- It **does not send anything** — it opens a chat with the text pre-filled; the person still has to tap Send.
- It is **stateless**: no webhook, no message id, no delivery or read status, no attribution into Supabase, no automation. Prefill is not delivery.
- That is fine for `showFollowup`: we hand the user a composed follow-up and they send it from their own WhatsApp. Our DB must not record it as "sent" or "delivered".

## What a WhatsApp bot for DailySarvam would need
- **Webhook** — a public HTTPS endpoint (Vercel route) subscribed to Meta's message and status events, verifying the `X-Hub-Signature-256` header.
- **Message handler** — parses text/interactive replies, calls the Sarvam APIs, enforces the 24-hour window, falls back to an approved template outside it.
- **Session state** — per-`wa_id` conversation state (Supabase table) with idempotency on the inbound message id (`wamid`) because webhooks retry; status webhooks (`sent`/`delivered`/`read`/`failed`) need a state machine, not "overwrite with last event".
- **Plumbing** — Meta app with the WhatsApp use case, a system-user access token, template create/approve calls, the registered number.

## Is it possible at ₹0?
- **wa.me path: yes, genuinely ₹0** — no fee, no approval, no setup, and it is already what we do.
- **Business API path: not in practice.** Platform access itself is free (no per-seat charge) and the 1,000 free service messages per number per month covers a tiny pilot, but marketing/utility templates bill from the first delivery, a payment method is required to keep delivering past the free tier (without one Meta delivers only within it), and verification, a dedicated number and a maintained webhook server are all non-zero effort.
- A ₹0 Business API bot is therefore only arguable in the narrow case of under 1,000 service replies a month, no business-initiated templates and no payment method — which defeats the point of a proactive follow-up channel.

## Recommendation
1. Keep the PWA as the product and `wa.me` share links as the WhatsApp touchpoint — free, no approval, already shipped. Put a short campaign tag in the pre-filled text (e.g. `[web]`) so a reply can be traced by eye, since the link tracks nothing itself.
2. Revisit the Business API only when (a) we want automated, business-initiated follow-ups at volume, or (b) we need replies captured into Supabase — and budget for per-message costs, verification and a webhook service.
3. Do not use unofficial WhatsApp automation libraries: they violate WhatsApp's terms and put the number at risk.
## Sources
- Meta — Pricing on the WhatsApp Business Platform: https://developers.facebook.com/docs/whatsapp/pricing/ · Updates effective 1 Oct 2026: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing · Conversation-based pricing (deprecated): https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/conversation-based-pricing
- WhatsApp for Business — FAQ: https://whatsappbusiness.com/resources/faq/ · Wabee — API requirements checklist: https://wabee.chat/blog/whatsapp-business-api-requirements · Vectalk — getting API access: https://vectalk.com.br/blog/en/how-to-get-whatsapp-api-access/
- SendFromChat — wa.me click-to-chat, what it can't do: https://sendfromchat.com/guides/whatsapp-click-to-chat-link-wa-me · Unipile — wa.me link vs API: https://www.unipile.com/api-whatsapp-link/
- Pelocal — Oct 2026 charges and INR rate card: https://pelocal.com/updates/meta-charges-oct-2026.html · whats91 — India rates from 1 Oct 2026: https://whats91.com/blog/meta-whatsapp-pricing-october-2026-india
