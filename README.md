# VitalWatch

A real-time ICU patient vitals monitoring system. Streams live physiological data from an IoT simulator to a FastAPI backend, calculates NEWS2 (National Early Warning Score 2) risk scores, triggers email alerts for high-risk patients, and displays everything in a React dashboard.

---

## Features

- **Live vitals monitoring** — heart rate, SpO₂, systolic BP, respiratory rate, temperature, AVPU consciousness
- **NEWS2 scoring** — auto-calculated on every vitals submission with clinical risk classification (Normal / Low-Med / High / Critical)
- **Automated alerts** — email notifications sent to the responsible doctor when NEWS2 ≥ 5
- **Multi-view dashboard** — Dashboard, Alerts, Patients, Vitals, and Wards views
- **IoT simulator** — realistic vitals generator with optional crisis/deterioration mode
- **REST API** — documented via FastAPI's built-in Swagger UI at `/docs`

---

## Tech Stack

| Layer     | Technology                                                           |
| --------- | -------------------------------------------------------------------- |
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, TanStack Query |
| Backend   | FastAPI, SQLAlchemy, MySQL (PyMySQL)                                 |
| Simulator | Python, `requests`                                                   |

---

## Project Structure

```
vitalwatch/
├── backend/
│   ├── main.py          # FastAPI app, all routes
│   ├── models.py        # SQLAlchemy ORM models (Patient, Vital, Alert)
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── database.py      # DB engine and session setup
│   ├── news2.py         # NEWS2 scoring algorithm
│   ├── alerts.py        # Email alert dispatch
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Dashboard.tsx   # Main layout with all views
│       │   ├── PatientCard.tsx # Sidebar patient list item
│       │   ├── AlertPanel.tsx  # Right-panel alert list
│       │   └── VitalsChart.tsx # Recharts line chart wrapper
│       ├── hooks/
│       │   └── useVitals.ts    # Data-fetching hooks (patients, vitals, alerts)
│       ├── api/
│       │   └── client.ts       # Axios base client
│       └── types/
│           └── index.ts        # Shared TypeScript interfaces
└── iot_simulator/
    └── simulate.py      # Vitals generator — POSTs to backend every N seconds
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+

---

### 1. Backend

```bash
cd backend
pip install fastapi uvicorn sqlalchemy pydantic
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The dashboard will open at `http://localhost:5173`.

---

### 3. IoT Simulator

```bash
cd iot_simulator
python simulate.py
```

By default the simulator sends vitals for **Patient #2** every **5 seconds**.  
Edit the constants at the top of `simulate.py` to change the target patient, interval, or enable/disable crisis mode:

```python
PATIENT_ID = 2        # Which patient to stream data for
INTERVAL   = 5        # Seconds between readings
SIMULATE_CRISIS = True  # Gradually deteriorate vitals over time
```

---

## API Reference

| Method  | Endpoint                      | Description                                    |
| ------- | ----------------------------- | ---------------------------------------------- |
| `POST`  | `/patients`                   | Create a new patient                           |
| `GET`   | `/patients`                   | List all patients                              |
| `GET`   | `/patients/{id}`              | Get a single patient                           |
| `POST`  | `/vitals/{patient_id}`        | Submit vitals reading (triggers NEWS2 + alert) |
| `GET`   | `/vitals/{patient_id}/latest` | Get last 30 vitals for a patient               |
| `GET`   | `/alerts`                     | Get all unacknowledged alerts                  |
| `GET`   | `/alerts/all`                 | Get full alert history                         |
| `PATCH` | `/alerts/{id}/ack`            | Acknowledge an alert                           |
| `GET`   | `/`                           | Health check                                   |

---

## NEWS2 Risk Levels

| Score | Risk       | Action                          |
| ----- | ---------- | ------------------------------- |
| 0     | Normal     | Routine monitoring              |
| 1–4   | Low-Medium | Increased monitoring frequency  |
| 5–6   | High       | Urgent review within 30 minutes |
| ≥ 7   | Critical   | Immediate clinical escalation   |

Alerts (email) are automatically dispatched for scores ≥ 5.

---

## Database

VitalWatch uses **MySQL** via SQLAlchemy ORM. The database and all tables are created automatically on backend startup.

### Configuration

Connection details are read from environment variables (`.env` file in `backend/`):

```env
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_NAME=vitalwatch
```

The connection string is assembled as:

```
mysql+pymysql://<DB_USER>:<DB_PASSWORD>@<DB_HOST>/<DB_NAME>
```

Install the MySQL driver alongside the other backend dependencies:

```bash
pip install pymysql python-dotenv
```

---

### Schema

#### `patients`

| Column         | Type         | Description                                  |
| -------------- | ------------ | -------------------------------------------- |
| `id`           | INT (PK)     | Auto-increment primary key                   |
| `name`         | VARCHAR(100) | Full patient name                            |
| `age`          | INT          | Patient age                                  |
| `ward`         | VARCHAR(50)  | Ward/unit name                               |
| `condition`    | VARCHAR(100) | Primary clinical condition                   |
| `doctor_phone` | VARCHAR(20)  | Responsible doctor's phone                   |
| `doctor_email` | VARCHAR(100) | Responsible doctor's email (used for alerts) |
| `created_at`   | DATETIME     | Record creation timestamp (server default)   |

#### `vitals`

| Column             | Type       | Description                        |
| ------------------ | ---------- | ---------------------------------- |
| `id`               | INT (PK)   | Auto-increment primary key         |
| `patient_id`       | INT (FK)   | References `patients.id`           |
| `pulse`            | INT        | Heart rate (bpm)                   |
| `spo2`             | FLOAT      | Oxygen saturation (%)              |
| `systolic_bp`      | INT        | Systolic blood pressure (mmHg)     |
| `respiratory_rate` | INT        | Breaths per minute                 |
| `temperature`      | FLOAT      | Body temperature (°C)              |
| `avpu`             | VARCHAR(1) | Consciousness level: A / V / P / U |
| `news2_score`      | INT        | Calculated NEWS2 score             |
| `recorded_at`      | DATETIME   | Reading timestamp (server default) |

#### `alerts`

| Column         | Type         | Description                               |
| -------------- | ------------ | ----------------------------------------- |
| `id`           | INT (PK)     | Auto-increment primary key                |
| `patient_id`   | INT (FK)     | References `patients.id`                  |
| `news2_score`  | INT          | Score at time of alert                    |
| `message`      | VARCHAR(500) | Human-readable alert message              |
| `acknowledged` | BOOLEAN      | Whether a clinician has acknowledged it   |
| `sent_at`      | DATETIME     | Alert creation timestamp (server default) |

---

## Dashboard Views

| Nav Item      | Content                                                           |
| ------------- | ----------------------------------------------------------------- |
| **Dashboard** | Hero banner, summary cards, patient grid, live vitals, vitals log |
| **Alerts**    | All active alerts with risk badge, message, and patient info      |
| **Patients**  | Full patient table (age, ward, condition, doctor email, risk)     |
| **Vitals**    | Live readings + historical charts for the selected patient        |
| **Wards**     | Patients grouped by ward with quick risk indicators               |
