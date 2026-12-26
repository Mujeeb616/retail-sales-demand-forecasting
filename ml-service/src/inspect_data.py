
import pandas as pd

# Load dataset
df = pd.read_csv("data/train.csv")

# Convert date column to datetime
df["date"] = pd.to_datetime(df["date"])

# Sort records by date
df = df.sort_values(["store", "item", "date"])

# Display dataset information
print("\nDataset shape:", df.shape)

print("\nDate range:")
print(df["date"].min(), "to", df["date"].max())

print("\nNumber of stores:", df["store"].nunique())
print("Number of items:", df["item"].nunique())

print("\nMissing values:")
print(df.isnull().sum())

print("\nSales statistics:")
print(df["sales"].describe())
