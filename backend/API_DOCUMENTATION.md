
# India Location Selector API Documentation

## 1. Project Overview

The India Location Selector API provides geographical information for India.

It supports:
- States
- Districts
- Subdistricts
- Villages
- Village search
- Village details
- Pagination

Base URL:
http://localhost:3000

API Version:
v1

## 2. Authentication

All `/v1` endpoints require an API key.

Request Header:

X-API-Key: test_api_key_123

The API key is configured in the backend authentication middleware.

Note: The current key is for local development. Use environment variables and a secure key before production deployment.

## 3. API Endpoints

### 3.1 Get All States

GET /v1/states

Description:
Returns all available states.

Example:
GET http://localhost:3000/v1/states

### 3.2 Get Districts by State

GET /v1/states/:id/districts

Description:
Returns districts belonging to a selected state.

Example:
GET /v1/states/1/districts

### 3.3 Get Subdistricts by District

GET /v1/districts/:id/subdistricts

Description:
Returns subdistricts belonging to a selected district.

Example:
GET http://localhost:3000/v1/districts/1/subdistricts

### 3.4 Get Villages by Subdistrict

GET /v1/subdistricts/:id/villages

Description:
Returns villages belonging to a selected subdistrict.

Query Parameters:
- page: Page number (default: 1)
- limit: Records per page (default: 50, maximum: 100)

Example:
GET http://localhost:3000/v1/subdistricts/1/villages?page=1&limit=50

### 3.5 General Village Search

GET /v1/search

Description:
Searches villages by name.

Query Parameters:
- q: Search keyword (minimum 2 characters)

Example:
GET http://localhost:3000/v1/search?q=Anantapur

Maximum results: 20.

### 3.6 Paginated Village Search

GET /v1/villages/search

Description:
Searches villages by name with pagination.

Query Parameters:
- q: Search keyword (minimum 2 characters)
- page: Page number (default: 1)
- limit: Records per page (default: 20, maximum: 100)

Example:
GET http://localhost:3000/v1/villages/search?q=Anantapur&page=1&limit=20

### 3.7 Get Complete Village Details

GET /v1/villages/:id/details

Description:
Returns complete geographical details of a village, including:
- Village name and code
- Subdistrict name and code
- District name and code
- State name and code

Example:
GET http://localhost:3000/v1/villages/1/details

## 4. Standard API Response

Successful responses contain:

{
  "success": true,
  "count": 1,
  "data": [],
  "meta": {
    "requestId": "generated-request-id",
    "timestamp": "2026-11-27T00:00:00.000Z"
  }
}

## 5. Pagination Response

Paginated endpoints additionally return:

{
  "pagination": {
    "currentPage": 1,
    "limit": 50,
    "totalRecords": 500,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}

## 6. HTTP Status Codes

- 200: Request successful
- 400: Invalid input or query parameters
- 401: API key or secret required
- 403: Invalid API key or secret
- 404: Resource or API endpoint not found
- 429: API rate limit exceeded
- 500: Internal server error

## 7. Rate Limiting

The API uses express-rate-limit.

Configured limit:
- 5000 requests
- 24-hour time window

## 8. Technology Stack

Frontend:
- HTML
- CSS
- JavaScript

Backend:
- Node.js
- Express.js

Database:
- SQLite

ORM:
- Prisma

Security:
- API Key Authentication
- API Secret Authentication for non-GET requests
- Rate Limiting

Excel Processing:
- SheetJS (xlsx)

## 9. Database Models

State
- id
- code
- name

District
- id
- code
- name
- stateId

SubDistrict
- id
- code
- name
- districtId

Village
- id
- code
- name
- subDistrictId

## 10. Server

Development command:

npm run dev

Production-style start command:

npm start

Local server:

http://localhost:3000
