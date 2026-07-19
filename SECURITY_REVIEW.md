# Stello — Security Self-Review

**Reviewer:** Project team (self-review, per Level 6 requirement — "Security review approved by mentors/team")
**Date:** July 2026
**Scope:** sXLM Token contract, Staking contract (both live on Stellar mainnet)
**Contract addresses:**
- sXLM Token: `CDWCHBTYGG4BBHZ6XTON4B7PKZG3LPFRJBF7DER2HJ4IQQZQOF675NY2`
- Staking: `CAZX5E745IU525X6ZVFZCVWFXLRDGYAMYC7EALBAUHHW74HTLCBMQDAM`

---

## 1. Access Control

| Check | Status | Notes |
|---|---|---|
| Admin-only functions require `require_auth()` | ✅ Pass | `set_admin`, `set_minter`, `set_cooldown_period`, `pause`/`unpause`, `set_treasury`, `apply_slashing`, `update_validators` all gated to admin |
| Minter role separated from admin | ✅ Pass | Token `minter` is set to the Staking contract address, not a wallet — only the staking contract can mint sXLM, matching the deposit flow |
| User-initiated actions require the user's own auth | ✅ Pass | `deposit`, `request_withdrawal`, `claim_withdrawal` all call `user.require_auth()`, preventing anyone from moving funds on another user's behalf |
| Admin key custody | ⚠️ Noted | A single EOA (externally owned account) currently holds admin rights. **Planned improvement:** migrate to a multisig or timelocked admin for production hardening (tracked in Roadmap) |

## 2. Fund Safety

| Check | Status | Notes |
|---|---|---|
| Deposits move XLM into the contract before minting sXLM | ✅ Pass | `deposit` calls `xlm_client.transfer()` to the contract before calling `mint`, so sXLM can't be minted without backing XLM arriving first |
| First-deposit manipulation ("inflation attack") protection | ✅ Pass | `MINIMUM_INITIAL_DEPOSIT` dead-shares pattern implemented — a fixed amount of shares is permanently locked on the first deposit, preventing the classic empty-vault share-price manipulation exploit seen in other vault-style contracts |
| Withdrawal cooldown prevents instant drain | ✅ Pass | `request_withdrawal` burns sXLM immediately but XLM is only released after `claim_withdrawal`, gated by `cooldown_period` (ledger-based) |
| Double-claim prevention | ✅ Pass | `WithdrawalRequest.claimed` flag checked before releasing funds; `get_withdrawal` confirms `claimed: true` post-claim |
| Pause mechanism for emergencies | ✅ Pass | `require_not_paused()` guards deposit; admin can `pause()`/`unpause()` the contract if an issue is discovered |

## 3. Arithmetic Safety

| Check | Status | Notes |
|---|---|---|
| Deposit/withdrawal amounts validated as positive | ✅ Pass | `deposit` panics on `xlm_amount <= 0` |
| Soroban SDK integer types (`i128`) used throughout | ✅ Pass | Avoids native overflow issues common with smaller int types; Soroban SDK operations panic on overflow by default rather than silently wrapping |

## 4. Testing Performed

| Test | Result |
|---|---|
| Deposit → mint sXLM (mainnet, live transaction) | ✅ Confirmed — see README "Verified end-to-end on mainnet" |
| Request withdrawal → sXLM burned, request recorded | ✅ Confirmed |
| Claim withdrawal after cooldown → XLM returned to user | ✅ Confirmed |
| Fee-sponsored (gasless) deposit via fee-bump transaction | ✅ Confirmed |
| Double-claim attempt | ✅ Blocked by `claimed` flag |
| Unauthorized admin call attempt (wrong signer) | ✅ Blocked by `require_auth()` |

## 5. Known Limitations / Not Yet Covered

- No formal third-party audit has been performed — this is a self-review by the project team, consistent with the "Security review approved by mentors/team" path offered by the program (as opposed to a paid third-party audit).
- LP Pool, Lending, and Governance contracts are **not yet deployed to mainnet** and are therefore out of scope for this review; they remain on testnet pending further testing.
- Admin key is a single-signer wallet, not a multisig. This is an accepted short-term risk for the current small-scale mainnet pilot and is flagged for the next development phase.
- No formal fuzz-testing or invariant-testing suite has been run against the Rust contract code yet.

## 6. Recommendations for Next Phase

1. Migrate admin authority to a multisig (ties into the "Multi-signature Logic" advanced feature option for a future cycle).
2. Add automated test coverage (unit + integration) in CI before further mainnet contract deployments (LP Pool, Lending, Governance).
3. Pursue a third-party audit once TVL grows beyond the pilot stage.
4. Add rate-limiting / anomaly monitoring on large deposits or withdrawals.

---

*This review was conducted internally by the project team as part of Level 6 Black Belt submission requirements, and reflects the current, live mainnet deployment.*
