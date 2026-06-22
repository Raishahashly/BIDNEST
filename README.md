# BidNest 🏡🔨

### Reverse Marketplace for Home Services

*"Post Your Need. Compare Quotes. Hire with Confidence."*

---

## 📌 Overview

BidNest is a full-stack reverse marketplace platform that connects customers with skilled home service professionals through a competitive bidding mechanism.

Unlike traditional service platforms where customers search for providers individually, BidNest enables customers to post service requests and allows registered service providers to submit quotations for those requests. Customers can compare multiple bids based on pricing, ratings, availability, and estimated completion time before selecting a provider.

The platform aims to improve transparency, reduce customer effort, and create fair opportunities for service professionals.

---

## 🚀 Features

### Customer Module

* Register and Login
* Update Profile
* Post Service Requests
* Edit or Delete Requests
* View Submitted Bids
* Compare Quotations
* Accept a Service Provider
* Track Service Status
* View Service History
* Rate and Review Providers

---

### Service Provider Module

* Register and Login
* Browse Service Requests
* Search and Filter Requests
* Submit Quotations
* Edit or Withdraw Bids
* View Assigned Jobs
* Update Service Status
* Mark Jobs as Completed
* View Ratings and Reviews

---

### Admin Module

* Admin Authentication
* Verify Service Providers
* Manage Users
* Remove Spam Listings
* Monitor Platform Activities
* Generate Reports and Analytics

---

## 🏗️ System Architecture

Customer (React UI)
│
▼
REST APIs
│
▼
Spring Boot Backend
│
▼
Spring Security + JWT
│
▼
Spring Data JPA
│
▼
MySQL Database

---

## 🛠️ Tech Stack

| Layer              | Technology      |
| ------------------ | --------------- |
| Frontend           | React.js        |
| Backend            | Spring Boot     |
| Database           | MySQL           |
| Authentication     | JWT             |
| ORM                | Spring Data JPA |
| Build Tool         | Maven           |
| API Testing        | Postman         |
| Version Control    | Git             |
| Repository Hosting | GitHub          |

---

## 📂 Proposed Project Structure

bidnest/

├── frontend/

│ ├── src/

│ ├── components/

│ ├── pages/

│ └── services/

│

├── backend/

│ ├── controller/

│ ├── service/

│ ├── repository/

│ ├── entity/

│ ├── dto/

│ ├── config/

│ └── security/

│

├── docs/

│ ├── SRS.md

│ ├── ERDiagram.png

│ ├── UseCaseDiagram.png

│ └── ClassDiagram.png

│

└── README.md

---

## 📋 Use Cases

### Customer

* Register
* Login
* Post Service Request
* View Bids
* Compare Bids
* Accept Bid
* Track Services
* Review Providers

### Service Provider

* Register
* Login
* Browse Requests
* Submit Bids
* Edit Bids
* Mark Jobs Completed

### Admin

* Verify Providers
* Manage Users
* View Reports
* Platform Analytics

---

## 📊 Database Tables

### Users

* user_id
* name
* email
* phone
* password
* role

### Service Requests

* request_id
* customer_id
* title
* description
* category
* address
* budget
* preferred_date
* status

### Bids

* bid_id
* provider_id
* request_id
* amount
* message
* availability
* duration
* status

### Reviews

* review_id
* provider_id
* customer_id
* rating
* comment
* date

---

## 🔐 Security Features

* JWT Authentication
* Password Encryption
* Role-Based Access Control
* Protected API Endpoints

---

## 🔮 Future Enhancements

* Online Payments
* In-App Chat
* Push Notifications
* Provider Verification
* AI-Based Price Suggestions
* Mobile Application
* Geo-location Support
* Escrow Payment System

---

## 🎯 Project Objectives

* Simplify home service hiring.
* Increase price transparency.
* Encourage fair competition among service providers.
* Improve customer experience.
* Build a scalable and secure marketplace.

---

## 📜 License

This project is developed for academic and learning purposes.

---

### BidNest

**Post Your Need. Compare Quotes. Hire with Confidence.**
