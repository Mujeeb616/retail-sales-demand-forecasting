
import pandas as pd

# Load dataset
df = pd.read_csv("data/train.csv")

# Convert date to datetime
df["date"] = pd.to_datetime(df["date"])

# Sort by store, item and date
df = df.sort_values(["store", "item", "date"])

# Extract date-based features
df["year"] = df["date"].dt.year
df["month"] = df["date"].dt.month
df["day"] = df["date"].dt.day
df["day_of_week"] = df["date"].dt.day_of_week
df["week_of_year"] = df["date"].dt.isocalendar().week.astype(int)
df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)

# Create previous sales features for each store and item
grouped = df.groupby(["store", "item"])["sales"]

df["lag_1"] = grouped.shift(1)
df["lag_7"] = grouped.shift(7)
df["lag_14"] = grouped.shift(14)
df["lag_28"] = grouped.shift(28)

# Create rolling average features using only past sales
df["rolling_mean_7"] = grouped.transform(
    lambda x: x.shift(1).rolling(7).mean()
)

df["rolling_mean_28"] = grouped.transform(
    lambda x: x.shift(1).rolling(28).mean()
)

# Remove rows with missing lag/rolling values
df = df.dropna().reset_index(drop=True)

# Save processed dataset
df.to_csv("data/features.csv", index=False)

# Display results
print("Feature engineering completed successfully!")

print("\nNew dataset shape:", df.shape)

print("\nFeatures created:")
print(df.columns.tolist())

print("\nFirst five rows:")
print(df.head())

print("\nProcessed dataset saved to data/features.csv")
