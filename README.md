# RetailPro – Retail Sales & Demand Forecasting System

An AI-powered retail management application that helps store owners manage inventory, record sales, monitor business performance, and forecast future product demand.

## Overview

RetailPro combines a full-stack retail management system with a machine learning forecasting model to help retailers make better inventory and restocking decisions.

## Key Features

- **Dashboard:** Monitor revenue, profit, transactions, inventory and sales analytics.
- **Inventory Management:** Add, update, delete, search and restock products.
- **Sales Management:** Record transactions through a simple POS interface.
- **Automatic Stock Updates:** Inventory quantities decrease automatically after sales.
- **Demand Forecasting:** Predict product demand for the next 7 days.
- **Restock Recommendations:** Compare predicted demand with available stock to estimate restocking requirements.
- **Database Integration:** Store product and sales information using MongoDB.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Machine Learning | Python, LightGBM, Pandas |
| ML API | FastAPI |
| Version Control | Git, GitHub |

## Machine Learning Model

The forecasting model uses the Kaggle **Store Item Demand Forecasting** dataset.

- Historical data: 2013–2017
- Records: 913,000
- Stores: 10
- Products: 50
- Algorithm: LightGBM

### Model Performance

| Metric | LightGBM |
|---|---:|
| MAE | 5.94 |
| RMSE | 7.69 |

The model uses calendar features, historical sales lags and rolling averages to predict demand.

**Note:** The dataset contains historical sales through 2017. Forecasts are intended for demonstration and educational purposes, not as live predictions of current retail demand.

## Project Structure

```text
Retail Sales webapp/
│
├── backend/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   └── pages/
│   └── package.json
│
├── ml-service/
│   ├── models/
│   ├── src/
│   ├── main.py
│   └── requirement.txt
│
└── .gitignore
```

## Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/Mujeeb616/retail-sales-demand-forecasting.git
cd retail-sales-demand-forecasting
```

### 2. Start the backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend folder:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

Start the server:

```bash
node server.js
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in the terminal (usually http://localhost:5173).

### 4. Start the machine learning service

Download the Kaggle dataset and place `train.csv` inside `ml-service/data/`.

Open another terminal:

```bash
cd ml-service
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the required Python packages and start the API:

```bash
pip install fastapi uvicorn pandas numpy lightgbm scikit-learn joblib
uvicorn main:app --reload --port 8000
```

The forecasting API uses the `/forecast` endpoint.

## Dataset

[Kaggle – Store Item Demand Forecasting Challenge](https://www.kaggle.com/competitions/demand-forecasting-kernels-only)

Download the dataset separately. It is excluded from this repository to avoid uploading large data files.

## Future Improvements

- User authentication and role-based access.
- Live retail sales data integration.
- Improved forecasting using recent store-specific sales.
- Supplier lead-time and safety-stock calculations.
- Cloud deployment and production monitoring.

## Author

**Mujeeb**

GitHub: [@Mujeeb616](https://github.com/Mujeeb616)

---

*Built as a full-stack machine learning skill-lab project.*