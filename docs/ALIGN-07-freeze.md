# ALIGN-07 · Freeze parity foundation (DRAFT, not release-ready)

Reference: Parallel tests/m13-character-freeze.test.cjs and offline_modules/14-request-router.js at the approved baseline. Elsewhere currently has no role-freeze lifecycle. This draft adds persistent per-role state, exact deadline, cancellation, one farewell claim, reconnect state, storage validation, chat/proactive gates and core tests. It intentionally does NOT expose a UI or activate transitions in the app yet.

Release blockers:
- Wire transactional transition with rollback into app boot/tick and role settings/chat UI; keep archives readable and disable new interactions while frozen.
- Archive/settle active meeting, drama, focus and phone calls without fabricating facts; cancel owner-scoped tasks and block late results across chat, first-message, novel, diary, life execution, focus and uploads, including offline reload and other tabs.
- Wire actual scheduled farewell and reconnect to the native model prompt/reply lifecycle, at most once, with original-only provenance and no fake contact. Preserve planned versus completed facts; no backfill of frozen windows or auto-resend of dropped queue.
- Browser regressions: role isolation, failed save rollback, exact cutoff, cancel/replace, reload past cutoff, in-flight race, real recording protection, backup/restore, other role unaffected, reconnect.
- Verify Parallel's reference freeze regression independently; do not treat it as Elsewhere acceptance.

No ALIGN-08 changes. No release until integration and full regression pass.