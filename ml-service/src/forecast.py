
import pandas as pd
import joblib
from pathlib import Path

# Project directories
BASE_DIR = Path(__file__).resolve().parent.parent

DATA_PATH = BASE_DIR / "data" / "train.csv"
MODEL_PATH = BASE_DIR / "models" / "sales_forecasting_model.pkl"
OUTPUT_PATH = BASE_DIR / "data" / "forecast_results.csv"

# Load trained model
print("Loading trained LightGBM model...")

model = joblib.load(MODEL_PATH)

# Load historical sales data
print("Loading historical sales data...")

df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])

df = df.sort_values(["store", "item", "date"])

# Feature columns (must match training)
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

# Store future predictions
forecast_results = []

# Generate forecasts for each store and item
print("Generating 7-day sales forecasts...")

for (store, item), group in df.groupby(["store", "item"]):

    history = group["sales"].tolist()
    last_date = group["date"].max()

    for i in range(1, 8):

        future_date = last_date + pd.Timedelta(days=i)

        # Calendar features
        row = {
            "store": store,
            "item": item,
            "year": future_date.year,
            "month": future_date.month,
            "day": future_date.day,
            "day_of_week": future_date.dayofweek,
            "week_of_year": future_date.isocalendar().week,
            "is_weekend": int(future_date.day_of_week >= 5),

            # Historical sales features
            "lag_1": history[-1],
            "lag_7": history[-7],
            "lag_14": history[-14],
            "lag_28": history[-28],

            "rolling_mean_7": sum(history[-7:]) / 7,
            "rolling_mean_28": sum(history[-28:]) / 28
        }

        # Prepare input
        input_data = pd.DataFrame([row])[features]

        # Predict sales
        prediction = model.predict(input_data)[0]

        # Sales cannot be negative
        prediction = max(0, prediction)

        # Save prediction
        forecast_results.append({
            "date": future_date,
            "store": store,
            "item": item,
            "predicted_sales": round(prediction, 2)
        })

        # Add prediction to history for next day
        history.append(prediction)

# Save forecast results
forecast_df = pd.DataFrame(forecast_results)

forecast_df.to_csv(OUTPUT_PATH, index=False)

print("\nForecast generated successfully!")

print("Total predictions:", len(forecast_df))

print("\nFirst 10 predictions:")
print(forecast_df.head(10))

print("\nSaved to:", OUTPUT_PATH)
