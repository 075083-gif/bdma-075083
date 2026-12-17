use("bdma_olist");

// 1. Pre-cleaning audit counts
print("=== PRE-CLEANING COUNTS ===");
print("raw_orders:", db.raw_orders.countDocuments());
print("raw_order_items:", db.raw_order_items.countDocuments());
print("raw_orders missing delivered_customer_date:",
  db.raw_orders.countDocuments({
    $or: [
      { order_delivered_customer_date: null },
      { order_delivered_customer_date: "" }
    ]
  })
);
print("raw_order_items negative price/freight:",
  db.raw_order_items.countDocuments({
    $or: [{ price: { $lt: 0 } }, { freight_value: { $lt: 0 } }]
  })
);

// 2. Create indexes on raw collections for fast $lookup joins
db.raw_category_translation.createIndex({ product_category_name: 1 });
db.raw_order_items.createIndex({ order_id: 1 });
db.raw_order_payments.createIndex({ order_id: 1 });
db.raw_order_reviews.createIndex({ order_id: 1 });

// 3. Clean customers
db.raw_customers.aggregate([
  {
    $project: {
      _id: 0,
      customer_id: "$customer_id",
      customer_unique_id: "$customer_unique_id",
      customer_zip_code_prefix: { $toString: "$customer_zip_code_prefix" },
      customer_city: { $toLower: { $trim: { input: { $toString: "$customer_city" } } } },
      customer_state: { $toUpper: { $trim: { input: { $toString: "$customer_state" } } } }
    }
  },
  { $out: "customers" }
]);
db.customers.createIndex({ customer_id: 1 }, { unique: true });

// 4. Clean sellers
db.raw_sellers.aggregate([
  {
    $project: {
      _id: 0,
      seller_id: "$seller_id",
      seller_zip_code_prefix: { $toString: "$seller_zip_code_prefix" },
      seller_city: { $toLower: { $trim: { input: { $toString: "$seller_city" } } } },
      seller_state: { $toUpper: { $trim: { input: { $toString: "$seller_state" } } } }
    }
  },
  { $out: "sellers" }
]);
db.sellers.createIndex({ seller_id: 1 }, { unique: true });

// 5. Clean products + join English category translation
db.raw_products.aggregate([
  {
    $lookup: {
      from: "raw_category_translation",
      localField: "product_category_name",
      foreignField: "product_category_name",
      as: "cat_trans"
    }
  },
  {
    $project: {
      _id: 0,
      product_id: "$product_id",
      category_pt: { $ifNull: ["$product_category_name", "unknown"] },
      category_en: {
        $ifNull: [
          { $arrayElemAt: ["$cat_trans.product_category_name_english", 0] },
          "unknown"
        ]
      },
      product_weight_g: { $convert: { input: "$product_weight_g", to: "double", onError: null, onNull: null } },
      product_length_cm: { $convert: { input: "$product_length_cm", to: "double", onError: null, onNull: null } },
      product_height_cm: { $convert: { input: "$product_height_cm", to: "double", onError: null, onNull: null } },
      product_width_cm: { $convert: { input: "$product_width_cm", to: "double", onError: null, onNull: null } }
    }
  },
  { $out: "products" }
]);
db.products.createIndex({ product_id: 1 }, { unique: true });

// 6. Build clean orders (cast dates + embed items, payments, review)
db.raw_orders.aggregate([
  {
    $lookup: {
      from: "raw_order_items",
      localField: "order_id",
      foreignField: "order_id",
      as: "raw_items"
    }
  },
  {
    $lookup: {
      from: "raw_order_payments",
      localField: "order_id",
      foreignField: "order_id",
      as: "raw_payments"
    }
  },
  {
    $lookup: {
      from: "raw_order_reviews",
      localField: "order_id",
      foreignField: "order_id",
      as: "raw_reviews"
    }
  },
  {
    $project: {
      _id: 0,
      order_id: "$order_id",
      customer_id: "$customer_id",
      order_status: { $toLower: { $trim: { input: "$order_status" } } },
      order_purchase_timestamp: {
        $convert: { input: "$order_purchase_timestamp", to: "date", onError: null, onNull: null }
      },
      order_approved_at: {
        $convert: { input: "$order_approved_at", to: "date", onError: null, onNull: null }
      },
      order_delivered_carrier_date: {
        $convert: { input: "$order_delivered_carrier_date", to: "date", onError: null, onNull: null }
      },
      order_delivered_customer_date: {
        $convert: { input: "$order_delivered_customer_date", to: "date", onError: null, onNull: null }
      },
      order_estimated_delivery_date: {
        $convert: { input: "$order_estimated_delivery_date", to: "date", onError: null, onNull: null }
      },
      items: {
        $map: {
          input: "$raw_items",
          as: "it",
          in: {
            order_item_id: { $toInt: "$$it.order_item_id" },
            product_id: "$$it.product_id",
            seller_id: "$$it.seller_id",
            price: { $toDouble: "$$it.price" },
            freight_value: { $toDouble: "$$it.freight_value" }
          }
        }
      },
      payments: {
        $map: {
          input: "$raw_payments",
          as: "pay",
          in: {
            payment_sequential: { $toInt: "$$pay.payment_sequential" },
            payment_type: { $toLower: { $trim: { input: "$$pay.payment_type" } } },
            payment_installments: { $toInt: "$$pay.payment_installments" },
            payment_value: { $toDouble: "$$pay.payment_value" }
          }
        }
      },
      review: {
        $cond: [
          { $gt: [{ $size: "$raw_reviews" }, 0] },
          {
            review_id: { $arrayElemAt: ["$raw_reviews.review_id", 0] },
            review_score: { $toInt: { $arrayElemAt: ["$raw_reviews.review_score", 0] } },
            review_comment_message: { $arrayElemAt: ["$raw_reviews.review_comment_message", 0] }
          },
          null
        ]
      }
    }
  },
  { $out: "orders" }
], { allowDiskUse: true });
db.orders.createIndex({ order_id: 1 }, { unique: true });

// 7. Post-cleaning verification
print("=== POST-CLEANING COUNTS ===");
print("orders:", db.orders.countDocuments());
print("customers:", db.customers.countDocuments());
print("products:", db.products.countDocuments());
print("sellers:", db.sellers.countDocuments());
print("orders with 0 items (missing line items):", db.orders.countDocuments({ items: { $size: 0 } }));
