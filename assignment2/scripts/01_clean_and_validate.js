use("bdma_assignment2");

print("=== PRE-CLEANING COUNTS ===");
print("raw_bookings:", db.raw_bookings.countDocuments());
print("negative adr:", db.raw_bookings.countDocuments({ adr: { $lt: 0 } }));
print("extreme adr (>1000):", db.raw_bookings.countDocuments({ adr: { $gt: 1000 } }));
print("undefined distribution_channel:", db.raw_bookings.countDocuments({ distribution_channel: "Undefined" }));

db.raw_bookings.aggregate([
  {
    $addFields: {
      children_clean: { $ifNull: [{ $convert: { input: "$children", to: "int", onError: 0, onNull: 0 } }, 0] },
      adults_clean: { $convert: { input: "$adults", to: "int", onError: 0, onNull: 0 } },
      babies_clean: { $convert: { input: "$babies", to: "int", onError: 0, onNull: 0 } },
      weekend_nights: { $convert: { input: "$stays_in_weekend_nights", to: "int", onError: 0, onNull: 0 } },
      week_nights: { $convert: { input: "$stays_in_week_nights", to: "int", onError: 0, onNull: 0 } },
      adr_num: { $convert: { input: "$adr", to: "double", onError: null, onNull: null } },
      lead_time_num: { $convert: { input: "$lead_time", to: "int", onError: 0, onNull: 0 } },
      is_canceled_num: { $convert: { input: "$is_canceled", to: "int", onError: 0, onNull: 0 } },
      country_clean: {
        $cond: [
          { $or: [{ $eq: ["$country", null] }, { $eq: ["$country", ""] }] },
          "Unknown",
          "$country"
        ]
      }
    }
  },
  {
    $addFields: {
      total_guests: { $add: ["$adults_clean", "$children_clean", "$babies_clean"] },
      total_nights: { $add: ["$weekend_nights", "$week_nights"] },
      estimated_revenue: { $round: [{ $multiply: ["$adr_num", { $add: ["$weekend_nights", "$week_nights"] }] }, 2] },
      lead_time_bucket: {
        $switch: {
          branches: [
            { case: { $lte: ["$lead_time_num", 7] }, then: "0-7 days" },
            { case: { $lte: ["$lead_time_num", 30] }, then: "8-30 days" },
            { case: { $lte: ["$lead_time_num", 90] }, then: "31-90 days" },
            { case: { $lte: ["$lead_time_num", 180] }, then: "91-180 days" }
          ],
          default: "181+ days"
        }
      },
      has_outlier_adr: { $gt: ["$adr_num", 1000] }
    }
  },
  {
    $match: {
      adr_num: { $gte: 0 },
      total_guests: { $gt: 0 }
    }
  },
  {
    $project: {
      _id: 0,
      hotel: 1,
      is_canceled: "$is_canceled_num",
      lead_time: "$lead_time_num",
      lead_time_bucket: 1,
      arrival_date_year: { $toInt: "$arrival_date_year" },
      arrival_date_month: 1,
      total_guests: 1,
      total_nights: 1,
      country: "$country_clean",
      market_segment: 1,
      distribution_channel: 1,
      deposit_type: 1,
      customer_type: 1,
      adr: "$adr_num",
      estimated_revenue: 1,
      has_outlier_adr: 1,
      reservation_status: 1,
      reservation_status_date: {
        $convert: { input: "$reservation_status_date", to: "date", onError: null, onNull: null }
      }
    }
  },
  { $out: "bookings" }
], { allowDiskUse: true });

db.bookings.createIndex({ hotel: 1, distribution_channel: 1 });
db.bookings.createIndex({ arrival_date_year: 1, arrival_date_month: 1 });

print("=== POST-CLEANING COUNTS ===");
print("bookings (clean):", db.bookings.countDocuments());
print("removed (neg adr or 0 guests):", db.raw_bookings.countDocuments() - db.bookings.countDocuments());
print("flagged extreme adr (>1000):", db.bookings.countDocuments({ has_outlier_adr: true }));
