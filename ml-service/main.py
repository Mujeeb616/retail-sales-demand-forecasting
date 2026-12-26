
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import joblib
from pathlib import Path

app = FastAPI(title="Retail Demand Forecasting API")

# Allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Project paths
BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "models" / "sales_forecasting_model.pkl"
DATA_PATH = BASE_DIR / "data" / "train.csv"

# Load model and historical data
model = joblib.load(MODEL_PATH)

df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values(["store", "item", "date"])

# Features must match training
features = [
    "store",
    "item",
    "year",
    "month",
    "day",
    "day_of_week",
    "week_of_year",
    "is_weekend",
    "lag_1",
    "lag_7",
    "lag_14",
    "lag_28",
    "rolling_mean_7",
    "rolling_mean_28"
]


class ForecastRequest(BaseModel):
    store: int = Field(ge=1, le=10)
    item: int = Field(ge=1, le=50)
    days: int = Field(default=7, ge=1, le=30)


@app.get("/")
def home():
    return {
        "message": "Retail Demand Forecasting API is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True
    }


@app.post("/forecast")
def generate_forecast(request: ForecastRequest):

    # Get requested store and item history
    group = df[
        (df["store"] == request.store) &
        (df["item"] == request.item)
    ]

    if group.empty or len(group) < 28:
        raise HTTPException(
            status_code=404,
            detail="Insufficient historical data"
        )

    history = group["sales"].tolist()
    last_date = group["date"].max()

    results = []

    # Generate future predictions
    for i in range(1, request.days + 1):

        future_date = last_date + pd.Timedelta(days=i)

        row = {
            "store": request.store,
            "item": request.item,
            "year": future_date.year,
            "month": future_date.month,
            "day": future_date.day,
            "day_of_week": future_date.dayofweek,
            "week_of_year": future_date.isocalendar().week,
            "is_weekend": int(future_date.dayofweek >= 5),

            "lag_1": history[-1],
            "lag_7": history[-7],
            "lag_14": history[-14],
            "lag_28": history[-28],

            "rolling_mean_7": sum(history[-7:]) / 7,
            "rolling_mean_28": sum(history[-28:]) / 28
        }

        input_data = pd.DataFrame([row])[features]

        prediction = float(model.predict(input_data)[0])
        prediction = max(0, prediction)

        results.append({
            "date": future_date.strftime("%Y-%m-%d"),
            "predicted_sales": round(prediction, 2)
        })

        history.append(prediction)

    return {
        "store": request.store,
        "item": request.item,
        "forecast_days": request.days,
        "predictions": results,
        "total_predicted_sales": round(
            sum(x["predicted_sales"] for x in results), 2
        )
    }
