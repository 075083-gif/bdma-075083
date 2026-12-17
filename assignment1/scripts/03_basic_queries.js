use("bdma_olist");

print("=== Q1: TOP 5 MOST EXPENSIVE DELIVERED ORDERS (FILTER + PROJECTION + SORT) ===");
printjson(
  db.orders.find(
    { order_status: "delivered", "items.price": { $gt: 1000 } },
    { _id: 0, order_id: 1, order_status: 1, "items.price": 1, "items.freight_value": 1 }
  ).sort({ "items.price": -1 }).limit(5).toArray()
);

print("=== Q2: ORDER COUNT BY STATUS ===");
printjson(
  db.orders.aggregate([
    { $group: { _id: "$order_status", count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]).toArray()
);

print("=== Q3: EMBEDDED PAYMENTS SUMMARY BY TYPE ===");
printjson(
  db.orders.aggregate([
    { $unwind: "$payments" },
    {
      $group: {
        _id: "$payments.payment_type",
        transactions: { $sum: 1 },
        avg_value: { $avg: "$payments.payment_value" },
        total_value: { $sum: "$payments.payment_value" }
      }
    },
    {
      $project: {
        _id: 1,
        transactions: 1,
        avg_value_brl: { $round: ["$avg_value", 2] },
        total_value_brl: { $round: ["$total_value", 2] }
      }
    },
    { $sort: { total_value_brl: -1 } }
  ]).toArray()
);

print("=== Q4: TOP 5 PRODUCT CATEGORIES BY REVENUE ($lookup products) ===");
printjson(
  db.orders.aggregate([
    { $match: { order_status: "delivered" } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.product_id",
        foreignField: "product_id",
        as: "product_info"
      }
    },
    { $unwind: "$product_info" },
    {
      $group: {
        _id: "$product_info.category_en",
        units_sold: { $sum: 1 },
        total_revenue: { $sum: "$items.price" }
      }
    },
    {
      $project: {
        _id: 1,
        units_sold: 1,
        total_revenue_brl: { $round: ["$total_revenue", 2] }
      }
    },
    { $sort: { total_revenue_brl: -1 } },
    { $limit: 5 }
  ]).toArray()
);

print("=== Q5: TOP 5 CUSTOMER STATES BY ORDER COUNT ($lookup customers) ===");
printjson(
  db.orders.aggregate([
    {
      $lookup: {
        from: "customers",
        localField: "customer_id",
        foreignField: "customer_id",
        as: "cust"
      }
    },
    { $unwind: "$cust" },
    {
      $group: {
        _id: "$cust.customer_state",
        order_count: { $sum: 1 }
      }
    },
    { $sort: { order_count: -1 } },
    { $limit: 5 }
  ]).toArray()
);
