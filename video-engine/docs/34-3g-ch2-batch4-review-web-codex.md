# 3G chapter 2, batch 4 (T061-T063): web-enabled Codex review, 2026-12-25

Same method as docs/31-33. Sources for the claims: Wikipedia GPRS core network and Access Point Name, plus Electronics Notes (SGSN/GGSN carried from GPRS into UMTS). Codex's 3GPP quotes (TS 23.060, 23.003, 29.060) are not machine-verified.

Pass 1 (FIX FIRST on all three) and what changed:

| Episode | Finding | Applied |
|---|---|---|
| T061 | "must first attach then activate" is the phone-initiated path only (a GGSN can request activation) | "For phone-initiated data..." |
| T061 | PDP context is also held in the MS, not only SGSN and GGSN | Wording "among other places"; description names the phone and network-initiated activation as not covered |
| T062 | APN may be UE-provided, subscribed or SGSN-selected; DNS is one allowed resolution method | "can be resolved with DNS"; description caveat |
| T062 | "defines type of service" too strong | "can also point to a type of service" |
| T063 | GTP-U "one tunnel per PDP context" hides the RAB leg over Iu-PS; RNC-to-core map misleading | "in the core nodes"; the RNC map replaced by text cards; description names the Iu-PS leg and GTP-prime as not covered |

Pass 2: T063 PUBLISH. T061 still said core-only (fixed with "among other places"); T062 said a secondary PDP context reuses the APN (fixed: "first PDP context of a data session"). Not re-reviewed after those last two edits.

Remaining human checks: whether "among other places" is acceptable teaching wording for T061; APN selection wording for T062. All three: 31 checks pass, edge margin clear, no gates approved.
