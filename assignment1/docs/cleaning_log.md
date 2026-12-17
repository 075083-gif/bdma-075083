# Cleaning & Validation Log — Olist Brazilian E-Commerce

**Student:** Kartik Sagar (075083)  
**Database:** `bdma_olist` (MongoDB Atlas Cluster0)

## 1. Pre-Cleaning Audit Checks
| Check | Target Collection | Count Found | Action / Decision |
|---|---|---|---|
| Total raw orders | `raw_orders` | 99,441 | Retained all orders |
| Total raw order items | `raw_order_items` | 112,650 | Embedded inside `orders.items[]` |
| Missing delivery dates | `raw_orders` | 2,965 | Retained as `null` (valid for canceled/unshipped/processing orders) |
| Negative price or freight | `raw_order_items` | 0 | No invalid negative values found |

## 2. Transformations Applied
1. **Indexing for Joins:** Created indexes on `order_id` (`raw_order_items`, `raw_order_payments`, `raw_order_reviews`) and `product_category_name` (`raw_category_translation`) to prevent `MaxTimeMSExpired` timeouts during `$lookup`.
2. **Type Casting & Standardization:**
   - Converted all 5 timestamp fields in `orders` from strings to BSON `Date`.
   - Cast `price`, `freight_value`, `payment_value`, and product dimensions to `double`; `order_item_id`, `payment_sequential`, `payment_installments`, and `review_score` to `int`.
   - Trimmed and standardized `customer_city` / `seller_city` (lowercase), `customer_state` / `seller_state` (uppercase), and `order_status` / `payment_type` (lowercase).
   - Joined Portuguese product categories with `raw_category_translation` to populate `category_en`, defaulting missing values to `"unknown"`.
3. **Document Modeling:** Embedded `items[]`, `payments[]`, and `review` directly inside each `orders` document while referencing `customers`, `products`, and `sellers` by ID.
4. **Unique Indexes:** Added unique indexes on `orders.order_id`, `customers.customer_id`, `products.product_id`, and `sellers.seller_id`.

## 3. Post-Cleaning Verification Counts
| Collection | Document Count | Notes |
|---|---|---|
| `orders` | 99,441 | Matches `raw_orders` 1:1 (no lost orders) |
| `customers` | 99,441 | Clean 1:1 customer records |
| `products` | 32,951 | Enriched with English categories |
| `sellers` | 3,095 | Standardized city/state |
| `orders` with 0 items | 775 | Retained (e.g., unavailable/canceled orders with no line items) |
