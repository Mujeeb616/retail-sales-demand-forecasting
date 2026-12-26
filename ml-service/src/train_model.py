
import pandas as pd
import lightgbm as lgb
import joblib

from sklearn.metrics import mean_absolute_error, mean_squared_error
from pathlib import Path

# Load processed dataset
df = pd.read_csv("data/features.csv")

# Convert date column
df["date"] = pd.to_datetime(df["date"])

# Define features used by the model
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

target = "sales"

# Split data chronologically
# Training: before October 2017
# Testing: October to December 2017
train = df[df["date"] < "2017-10-01"]
test = df[df["date"] >= "2017-10-01"]

X_train = train[features]
y_train = train[target]

X_test = test[features]
y_test = test[target]

print("Training records:", len(X_train))
print("Testing records:", len(X_test))

# Create LightGBM model
model = lgb.LGBMRegressor(
    n_estimators=500,
    learning_rate=0.05,
    num_leaves=31,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42,
    n_jobs=-1,
    verbosity=-1
)

# Train model
print("\nTraining LightGBM model...")

model.fit(X_train, y_train)

# Generate predictions
predictions = model.predict(X_test)
# Baseline prediction: use sales from 7 days ago
baseline_predictions = X_test["lag_7"]

# Evaluate baseline
baseline_mae = mean_absolute_error(y_test, baseline_predictions)
baseline_rmse = mean_squared_error(y_test, baseline_predictions) ** 0.5

print("\nBaseline Evaluation Results")
print("---------------------------")
print("Baseline MAE:", round(baseline_mae, 2))
print("Baseline RMSE:", round(baseline_rmse, 2))

# Evaluate model
mae = mean_absolute_error(y_test, predictions)
rmse = mean_squared_error(y_test, predictions) ** 0.5

print("\nModel Evaluation Results")
print("------------------------")
print("MAE:", round(mae, 2))
print("RMSE:", round(rmse, 2))

# Save trained model
Path("models").mkdir(exist_ok=True)

joblib.dump(model, "models/sales_forecasting_model.pkl")

print("\nModel trained and saved successfully!")
