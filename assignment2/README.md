# BDMA Assignment 2 — Two Business Problems, Analysed With Queries

**Student:** Kartik Sagar  
**Roll Number:** 075083  
**Domain:** Hospitality (Hotel Booking Demand Dataset)  
**Database:** `bdma_assignment2`  
**Source:** Kaggle — Hotel Booking Demand by Jesse Mostipak (originally Nuno Antonio, Ana de Almeida, & Luis Nunes, *Data in Brief*, 2019)  
**Licence:** CC BY 4.0 (Attribution 4.0 International)  
**Period:** July 2015 – August 2017 (`119,390` raw bookings across City Hotel & Resort Hotel)

---

## 1. Repository Structure
* `docs/data_dictionary.md` — Field definitions, data types, units, and null handling.
* `docs/cleaning_log.md` — Dataset Quality Checklist, pre/post-cleaning evidence, and actions taken.
* `docs/findings_and_limitations.md` — Business problem statements, verified findings, recommendations, and limitations.
* `scripts/01_clean_and_validate.js` — Reproducible MongoDB cleaning & indexing script.
* `scripts/02_analysis_queries.js` — Reconciliation check + Problem 1 & Problem 2 aggregation pipelines.
* `outputs/` — Screenshots of `mongosh` query outputs.

---

## 2. Two Business Problems Framed

### Problem 1: Cancellation Rate & Revenue-at-Risk by Distribution Channel and Lead Time
* **Stakeholder:** Revenue Manager
* **Decision:** Decide which booking channels and lead-time windows require stricter deposit/cancellation policies or targeted confirmation reminders.
* **Population:** All cleaned bookings (`adr >= 0`, `total_guests > 0`, excluding `distribution_channel = "Undefined"`), with a **volume floor of `n >= 200` bookings** per segment to avoid ranking tiny noisy cohorts.
* **Metric:** `cancellation_rate_pct = (canceled_bookings / total_bookings) × 100` and `revenue_at_risk_eur = Σ(adr × total_nights)` for canceled bookings.

### Problem 2: Monthly ADR vs. Cancellation Seasonality by Hotel Type
* **Stakeholder:** Operations & Pricing Lead
* **Decision:** Optimize seasonal pricing and staffing plans across City Hotel and Resort Hotel.
* **Population:** Completed paid stays (`is_canceled = 0`, `adr > 0`, excluding extreme outlier `adr > 1000`) for ADR averages; all cleaned bookings for monthly cancellation rates.
* **Metric:** Average Daily Rate (`avg_adr_eur`, EUR) and monthly `cancellation_rate_pct` by `hotel` and `arrival_date_month`.

---

## 4. MongoDB Atlas Dashboard
![Hotel Booking Demand Dashboard](./dashboard_assignment2.png)

## 3. Setup & Execution Order
1. Import `hotel_bookings.csv` into `bdma_assignment2.raw_bookings` using MongoDB Compass.
2. Run `scripts/01_clean_and_validate.js` in `mongosh` to create the cleaned `bookings` collection and indexes.
3. Run `scripts/02_analysis_queries.js` in `mongosh` to generate reconciliation counts and both problem outputs.
