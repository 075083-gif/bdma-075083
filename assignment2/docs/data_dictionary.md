# Data Dictionary — Hotel Booking Demand (`bdma_assignment2.bookings`)

| Field | Type | Unit / Format | Meaning & Null Handling |
| :--- | :--- | :--- | :--- |
| `hotel` | String | Category | `City Hotel` or `Resort Hotel`. |
| `is_canceled` | Int32 | Binary (`0` / `1`) | `1` if booking was canceled, `0` otherwise. |
| `lead_time` | Int32 | Days | Days between booking date and arrival date. |
| `lead_time_bucket` | String | Category | Derived: `0-7 days`, `8-30 days`, `31-90 days`, `91-180 days`, `181+ days`. |
| `arrival_date_year` | Int32 | Year | `2015`, `2016`, or `2017`. |
| `arrival_date_month` | String | Month name | Arrival month (`January`–`December`). |
| `total_guests` | Int32 | Count | Derived: `adults + children + babies`. Missing `children` imputed as `0`. |
| `total_nights` | Int32 | Nights | Derived: `stays_in_weekend_nights + stays_in_week_nights`. |
| `country` | String | ISO 3-letter | Guest country code. Missing/blank values mapped to `"Unknown"`. |
| `market_segment` | String | Category | Market segment designation (e.g., `Online TA`, `Groups`, `Direct`). |
| `distribution_channel` | String | Category | Booking channel (`TA/TO`, `Direct`, `Corporate`, `GDS`, `Undefined`). |
| `deposit_type` | String | Category | `No Deposit`, `Non Refund`, or `Refundable`. |
| `customer_type` | String | Category | `Transient`, `Transient-Party`, `Contract`, or `Group`. |
| `adr` | Double | EUR / night | Average Daily Rate. |
| `estimated_revenue` | Double | EUR | Derived: `round(adr × total_nights, 2)`. |
| `has_outlier_adr` | Boolean | `true` / `false` | Flagged `true` when `adr > 1000` (retained, excluded from ADR averages). |
| `reservation_status` | String | Category | `Check-Out`, `Canceled`, or `No-Show`. |
| `reservation_status_date` | Date | ISO Date | Date of last reservation status update. |
