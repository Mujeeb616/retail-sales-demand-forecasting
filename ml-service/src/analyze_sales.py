
import pandas as pd
import matplotlib.pyplot as plt

# Load dataset
df = pd.read_csv("data/train.csv")

# Convert date
df["date"] = pd.to_datetime(df["date"])

# Total sales by date
daily_sales = df.groupby("date")["sales"].sum()

# Plot daily sales
plt.figure(figsize=(14, 6))
plt.plot(daily_sales.index, daily_sales.values)

plt.title("Daily Retail Sales Over Time")
plt.xlabel("Date")
plt.ylabel("Total Sales")
plt.grid(True)

plt.tight_layout()
plt.savefig("data/daily_sales.png")

print("Sales graph saved successfully!")
