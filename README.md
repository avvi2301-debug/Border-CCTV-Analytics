# Border CCTV Analytics

ARGUS-BORDER is an AI-oriented border security and CCTV monitoring dashboard. It combines a browser-based tactical operations interface with a Spring Boot backend for cameras, alerts, incidents, and analytics.

## Features

- Live CCTV monitoring and camera management
- Security alerts and incident tracking
- AI detection and analytics dashboard
- Reports and operational overview
- Tactical dark-mode interface with a real-time demo simulator

## Project Structure

```text
Border-CCTV-Analytics/
|-- index.html                 # Frontend entry page
|-- style.css                  # Dashboard styles
|-- script.js                  # Frontend interactions and data simulation
|-- border-cctv-backend/       # Spring Boot backend
|   |-- src/main/java/         # Controllers, models, and repositories
|   |-- src/main/resources/    # Application configuration
|   |-- database/              # MySQL database script
|   `-- pom.xml                # Maven configuration
`-- README.md
```

## Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Java 17, Spring Boot
- Database: MySQL
- Build tool: Maven

## Prerequisites

- Java 17 or newer
- Maven or the included Maven Wrapper
- MySQL 8 or newer
- A modern web browser

## Database Setup

1. Start MySQL.
2. Create the database and tables using:

   ```text
   border-cctv-backend/database/border_cctv_database.sql
   ```

3. Configure the database connection in:

   ```text
   border-cctv-backend/src/main/resources/application.properties
   ```

The default backend configuration uses MySQL database `border_cctv` on port `3306`.

## Run the Backend

From the repository root:

```powershell
cd border-cctv-backend
.\mvnw.cmd spring-boot:run
```

The backend starts on `http://localhost:8080`.

Health check:

```text
http://localhost:8080/api/health
```

## Run the Frontend

Open `index.html` directly in a browser or serve the repository root with a local static server.

For example, with Python:

```powershell
python -m http.server 5500
```

Then visit `http://localhost:5500`.
