# BDMA Assignment 1 — MongoDB Basics & Data Preparation

**Name:** Kartik Sagar  
**Roll Number:** 075083  
**Domain:** E-Commerce (Olist Brazilian E-Commerce Dataset)  
**Source:** [Kaggle — Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) (CC BY-NC-SA 4.0)

## 1. What One Document Represents
- **`orders`:** One customer order, with its line items (`items[]`), payment records (`payments[]`), and customer review (`review`) embedded.
- **`customers`:** One customer order profile (referenced by `orders.customer_id`).
- **`products`:** One product catalog entry with English category translation (referenced by `orders.items[].product_id`).
- **`sellers`:** One merchant/seller profile (referenced by `orders.items[].seller_id`).

## 2. Schema Design (Embedding vs. Referencing)
- **Embedded inside `orders`:** `items`, `payments`, and `review` — bounded arrays/subdocuments that are always queried together with the parent order.
- **Referenced collections:** `customers`, `products`, and `sellers` — shared entities across multiple orders, avoiding data duplication and update anomalies.

## 3. Setup & Execution Order
1. Download the Olist dataset from Kaggle and extract the CSVs (excluded from Git via `.gitignore`).
2. Store your MongoDB Atlas URI in a local `.env` file (`MONGO_URI=...`) — never commit credentials.
3. Import the raw CSVs into database `bdma_olist` as `raw_orders`, `raw_customers`, `raw_order_items`, `raw_order_payments`, `raw_order_reviews`, `raw_products`, `raw_sellers`, and `raw_category_translation`.
4. Run `scripts/02_clean_and_model.js` in `mongosh` to index, clean, type-cast, and build the final collections.
5. Run `scripts/03_basic_queries.js` in `mongosh` to reproduce all filters, counts, embedded queries, and `$lookup` aggregations.

## 4. Key Query Results Summary
- **Order Status Breakdown (Q2):** Delivered: `96,478` | Shipped: `1,107` | Canceled: `625` | Unavailable: `609` | Invoiced: `314` | Processing: `301` | Created: `5` | Approved: `2`.
- **Top Product Categories by Delivered Revenue (Q4):**
  1. `watches_gifts` — 5,859 units (R$ 1,166,176.98)
  2. `bed_bath_table` — 10,953 units (R$ 1,023,434.76)
  3. `sports_leisure` — 8,431 units (R$ 954,852.55)
  4. `computers_accessories` — 7,644 units (R$ 888,724.61)
- **Top 5 Customer States by Order Count (Q5):** SP (`41,746`), RJ (`12,852`), MG (`11,635`), RS (`5,466`), PR (`5,045`).

## 5. Limitations
- Geolocation CSV (~61 MB) was excluded to stay within MongoDB Atlas free-tier storage limits.
- 775 orders have no associated line items (`items: []`), primarily canceled/unavailable orders.

## 6. MongoDB Atlas Dashboard
![Olist E-Commerce Dashboard](./dashboard_assignment1.png)
