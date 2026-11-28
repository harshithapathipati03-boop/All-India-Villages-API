# 🇮🇳 All India Villages API – India Location Selector

## Project Overview
The All India Villages API is a location-based web application that allows users to explore Indian geographical locations through a hierarchical selection system.

Users can select a State, District, Subdistrict, and Village, and search for villages by name.

## Features
- State selection
- District selection based on the selected state
- Subdistrict selection based on the selected district
- Village selection based on the selected subdistrict
- Village search functionality
- Village details retrieval
- API authentication using API keys
- Paginated village listing and search
- Standardized API responses
- Rate limiting and error handling

## Technologies Used
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- Prisma ORM
- Database: SQLite (verify against your actual configuration)
- Git and GitHub

## Project Structure
```text
All-India-Villages-API/
├── backend/
│   ├── prisma/
│   ├── apiAuth.js
│   ├── responseFormatter.js
│   ├── server.js
│   └── package.json
├── data-processing/
│   └── importData.js
├── frontend/
│   ├── index.html
│   └── src/
├── package.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/v1/states` | Get all states |
| GET | `/v1/states/:id/districts` | Get districts |
| GET | `/v1/districts/:id/subdistricts` | Get subdistricts |
| GET | `/v1/subdistricts/:id/villages` | Get paginated villages |
| GET | `/v1/search?q=` | Search locations |
| GET | `/v1/villages/search?q=` | Search villages with pagination |
| GET | `/v1/villages/:id/details` | Get village details |

## Authentication
API requests require the `X-API-Key` header.

Do not publish real API keys or secrets in this repository.

## Running the Project
1. Clone the repository.
2. Install the required dependencies.
3. Configure the environment variables.
4. Configure and initialize the database.
5. Start the backend server.
6. Open the frontend using a local development server.

## Future Enhancements
- Improve API documentation.
- Add more geographical information.
- Improve search and filtering.
- Deploy the application online.

## Author
Pathipati Harshitha

## Repository
https://github.com/harshithapathipati03-boop/All-India-Villages-API
