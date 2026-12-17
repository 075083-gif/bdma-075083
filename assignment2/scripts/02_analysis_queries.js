use("bdma_assignment2");

print("=== RECONCILIATION CHECK ===");
printjson(
  db.bookings.aggregate([
    {
      $group: {
        _id: null,
        total_bookings: { $sum: 1 },
        total_canceled: { $sum: "$is_canceled" },
        total_completed: { $sum: { $cond: [{ $eq: ["$is_canceled", 0] }, 1, 0] } },
        avg_adr_all_excl_outlier: {
          $avg: { $cond: [{ $and: [{ $gt: ["$adr", 0] }, { $eq: ["$has_outlier_adr", false] }] }, "$adr", null] }
        }
      }
    }
  ]).toArray()
);

print("=== PROBLEM 1: CANCELLATION RATE & REVENUE AT RISK BY CHANNEL & LEAD TIME (n >= 200) ===");
printjson(
  db.bookings.aggregate([
    { $match: { distribution_channel: { $ne: "Undefined" } } },
    {
      $group: {
        _id: { channel: "$distribution_channel", lead_bucket: "$lead_time_bucket" },
        total_bookings: { $sum: 1 },
        canceled_bookings: { $sum: "$is_canceled" },
        revenue_at_risk: {
          $sum: { $cond: [{ $eq: ["$is_canceled", 1] }, "$estimated_revenue", 0] }
        }
      }
    },
    { $match: { total_bookings: { $gte: 200 } } },
    {
      $project: {
        _id: 0,
        channel: "$_id.channel",
        lead_bucket: "$_id.lead_bucket",
        total_bookings: 1,
        canceled_bookings: 1,
        cancellation_rate_pct: {
          $round: [{ $multiply: [{ $divide: ["$canceled_bookings", "$total_bookings"] }, 100] }, 2]
        },
        revenue_at_risk_eur: { $round: ["$revenue_at_risk", 2] }
      }
    },
    { $sort: { cancellation_rate_pct: -1 } }
  ]).toArray()
);

print("=== PROBLEM 2: MONTHLY ADR vs CANCELLATION RATE BY HOTEL (Completed Paid Stays) ===");
printjson(
  db.bookings.aggregate([
    {
      $group: {
        _id: { hotel: "$hotel", month: "$arrival_date_month" },
        total_bookings: { $sum: 1 },
        canceled_bookings: { $sum: "$is_canceled" },
        avg_adr_paid_completed: {
          $avg: {
            $cond: [
              { $and: [{ $eq: ["$is_canceled", 0] }, { $gt: ["$adr", 0] }, { $eq: ["$has_outlier_adr", false] }] },
              "$adr",
              null
            ]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        hotel: "$_id.hotel",
        month: "$_id.month",
        total_bookings: 1,
        cancellation_rate_pct: {
          $round: [{ $multiply: [{ $divide: ["$canceled_bookings", "$total_bookings"] }, 100] }, 2]
        },
        avg_adr_eur: { $round: ["$avg_adr_paid_completed", 2] }
      }
    },
    { $sort: { hotel: 1, avg_adr_eur: -1 } }
  ]).toArray()
);
