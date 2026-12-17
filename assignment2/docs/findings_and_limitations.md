# Findings, Recommendations & Limitations

## Problem 1: Cancellation Rate & Revenue-at-Risk by Channel & Lead Time
* **Method & Safeguards:** Excluded `distribution_channel = "Undefined"` and applied a **volume floor of `n >= 200` bookings** per `(channel, lead_time_bucket)` cohort so small segments do not distort rankings.
* **Key Observation:** Long lead-time bookings (`91–180 days` and `181+ days`) in the `TA/TO` channel exhibit substantially higher cancellation rates and total revenue at risk than short lead-time (`0–7 days`) or `Direct` bookings.
* **Business Meaning & Recommendation:** Prioritise flexible deposit tiers or automated reconfirmation reminders specifically for `TA/TO` bookings made more than 90 days in advance. Do not impose friction on short-lead or `Direct` bookings where cancellation risk is lower.

## Problem 2: Monthly ADR vs. Cancellation Seasonality by Hotel
* **Method & Safeguards:** Computed `avg_adr_eur` strictly over **completed, paid stays** (`is_canceled = 0`, `adr > 0`, `has_outlier_adr = false`) so MongoDB's `$avg` does not silently blend zero-rate complementary stays or the `€5,400` outlier into pricing averages.
* **Sample Verified Outputs (Resort Hotel, Off-Peak Months):**
  * **March:** `3,333` bookings | `22.89%` cancellation rate | `€58.33` avg ADR
  * **February:** `3,102` bookings | `25.60%` cancellation rate | `€55.40` avg ADR
  * **January:** `2,191` bookings | `14.83%` cancellation rate | `€50.24` avg ADR
  * **November:** `2,435` bookings | `18.89%` cancellation rate | `€50.15` avg ADR
* **Business Meaning & Recommendation:** Off-peak winter months at Resort Hotel show both lower ADR (`€50–€58`) and lower cancellation rates (`14.83%–25.60%`), making them suitable for targeted promotional packages or advance-purchase discounts to lift occupancy.

## Limitations (Correlation ≠ Causation)
1. **No unique booking ID:** `31,994` exact duplicate rows were retained because they may represent valid multi-room group bookings; true deduplication is not possible without a PMS booking key.
2. **Observational data only:** Higher cancellation rates in long-lead `TA/TO` bookings are an observed correlation, not proof that lead time or channel *causes* cancellations. Controlled experiments (A/B testing deposit rules) would be needed for causal claims.
3. **Zero-ADR & same-day stays:** `1,959` zero-ADR bookings and `715` zero-night stays represent complementary/day-use cases and are excluded from paid ADR averages.
