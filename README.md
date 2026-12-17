# BDMA Assignments – 075083

**Student:** Kartik Sagar  
**Roll Number:** 075083  
**Tools:** MongoDB Atlas, MongoDB Compass, `mongosh`, and GitHub  

This repository contains my individual Big Data Management & Analytics (BDMA) assignments, including reproducible data cleaning scripts, validation logs, analytical aggregation pipelines, query outputs, and dashboard documentation.

---

## Assignment 1 – MongoDB Basics & Data Preparation

**Domain:** E-Commerce (Olist Brazilian E-Commerce Dataset)  
**Source:** Kaggle — Brazilian E-Commerce Public Dataset by Olist (`CC BY-NC-SA 4.0`)  
**Database:** `bdma_olist`  

Demonstrates document modelling (embedding vs. referencing), data cleaning, type casting, validation, indexing, and relationship-aware MongoDB queries (`$lookup`, aggregations, filters, projections, sorting, and counts) across 4 core collections (`orders`, `customers`, `products`, `sellers`).

* [View Assignment 1 Documentation & Scripts](./assignment1/README.md)

### MongoDB Atlas Dashboard (Assignment 1)
![Olist E-Commerce Dashboard](./assignment1/dashboard_assignment1.png)

---

## Assignment 2 – Two Business Problems, Analysed With Queries

### MongoDB Atlas Dashboard (Assignment 2)
![Hotel Booking Demand Dashboard](./assignment2/dashboard_assignment2.png)


**Domain:** Hospitality (Hotel Booking Demand Dataset)  
**Source:** Kaggle — Hotel Booking Demand by Jesse Mostipak / Nuno Antonio et al. (`CC BY 4.0`)  
**Period:** July 2015 – August 2017 (`119,390` raw bookings across City Hotel & Resort Hotel)  
**Database:** `bdma_assignment2`  

Investigates two distinct business problems using multi-stage MongoDB aggregation pipelines, reconciliation checks, and a full Dataset Quality Checklist:

1. **Cancellation Rate & Revenue-at-Risk by Distribution Channel and Lead Time** — Framed for the Revenue Manager with a volume floor of `n >= 200` bookings per segment to avoid ranking small, noisy cohorts.
2. **Monthly ADR vs. Cancellation Seasonality by Hotel Type** — Framed for the Operations & Pricing Lead, computing average ADR strictly over completed paid stays (`is_canceled = 0`, `adr > 0`, excluding the `€5,400` outlier).

* [View Assignment 2 Documentation & Scripts](./assignment2/README.md)

---

## Repository Structure

```text
bdma-075083/
├── README.md
├── assignment1/
│   ├── README.md
│   ├── dashboard_assignment1.png
│   ├── docs/
│   │   └── cleaning_log.md
│   └── scripts/
│       ├── 02_clean_and_model.js
│       └── 03_basic_queries.js
└── assignment2/
    ├── README.md
    ├── docs/
    │   ├── data_dictionary.md
    │   ├── cleaning_log.md
    │   └── findings_and_limitations.md
    ├── scripts/
    │   ├── 01_clean_and_validate.js
    │   └── 02_analysis_queries.js
    └── outputs/
