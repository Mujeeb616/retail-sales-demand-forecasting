
import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useStore } from "../context/StoreContext";
import { productCatalog } from "../data/productCatalog";

function Forecast() {
  const { products } = useStore();

  const [store, setStore] = useState("1");
  const [selectedItemId, setSelectedItemId] = useState("1");

  const [forecastData, setForecastData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Find selected product from the complete Kaggle catalog
  const selectedCatalogItem =
    productCatalog.find(
      (item) => Number(item.id) === Number(selectedItemId)
    ) || productCatalog[0];

  // Check whether this catalog product exists in inventory
  const inventoryProduct = products.find(
    (product) =>
      Number(product.forecastItemId) ===
      Number(selectedCatalogItem?.id)
  );

  const currentStock = inventoryProduct
    ? Number(inventoryProduct.stock)
    : 0;

  const totalPredicted = forecastData.reduce(
    (total, day) => total + day.sales,
    0
  );

  const recommendedStock = Math.max(
    0,
    Math.ceil(totalPredicted - currentStock)
  );

  // GENERATE 7-DAY FORECAST
  const generateForecast = async () => {
    if (!selectedCatalogItem) {
      setError("No catalog products are available.");
      return;
    }

    setLoading(true);
    setError("");
    setForecastData([]);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/forecast",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            store: Number(store),
            item: Number(selectedCatalogItem.id),
            days: 7,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail || "Failed to generate forecast."
        );
      }

      const data = await response.json();

      if (!data.predictions || !Array.isArray(data.predictions)) {
        throw new Error("Invalid forecast response from API.");
      }

      const formattedData = data.predictions.map((prediction) => ({
        day: prediction.date,
        sales: Number(prediction.predicted_sales),
      }));

      setForecastData(formattedData);

    } catch (err) {
      console.error("Forecast error:", err);

      setError(
        err.message.includes("fetch")
          ? "Unable to connect to the forecasting API. Make sure FastAPI is running on port 8000."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forecast-page">

      <div className="forecast-header">
        <h1>Demand Forecasting</h1>
        <p>
          Predict future product demand and plan your inventory.
        </p>
      </div>

      <div className="forecast-controls dashboard-section">

        <div>
          <label>Select Store</label>

          <select
            value={store}
            onChange={(e) => {
              setStore(e.target.value);
              setForecastData([]);
              setError("");
            }}
          >
            {[...Array(10)].map((_, i) => (
              <option key={i} value={i + 1}>
                Store {i + 1}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Select Product from Catalog</label>

          <select
            value={selectedCatalogItem ? String(selectedCatalogItem.id) : ""}
            onChange={(e) => {
              setSelectedItemId(e.target.value);
              setForecastData([]);
              setError("");
            }}
          >
            {productCatalog.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <button
          className="generate-forecast-btn"
          onClick={generateForecast}
          disabled={loading || !selectedCatalogItem}
        >
          {loading ? "Generating..." : "Generate Forecast"}
        </button>

      </div>

      {selectedCatalogItem && (
        <div className="forecast-product-info">

          <div>
            <span>Selected Product</span>
            <h3>{selectedCatalogItem.name}</h3>
          </div>

          <div>
            <span>Forecast Item ID</span>
            <h3>{selectedCatalogItem.id}</h3>
          </div>

          <div>
            <span>Current Stock</span>
            <h3>{currentStock} units</h3>
            {!inventoryProduct && (
              <small>Not added to inventory yet</small>
            )}
          </div>

        </div>
      )}

      {error && (
        <div className="forecast-error">
          {error}
        </div>
      )}

      {loading && (
        <div className="dashboard-section forecast-message">
          Generating your 7-day demand forecast...
        </div>
      )}

      {forecastData.length > 0 && (
        <>

          <div className="forecast-stats">

            <div className="forecast-stat">
              <span>Predicted 7-Day Demand</span>
              <h2>{totalPredicted.toFixed(2)} units</h2>
            </div>

            <div className="forecast-stat">
              <span>Suggested Additional Stock</span>
              <h2 className={
                recommendedStock > 0
                  ? "restock-number"
                  : "stock-ok-number"
              }>
                {recommendedStock} units
              </h2>
            </div>

          </div>

          <div className="dashboard-section forecast-chart-section">

            <h2>Next 7 Days Demand Forecast</h2>

            <p>
              Predicted demand for {selectedCatalogItem.name} at Store {store}.
            </p>

            <div className="forecast-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData}>

                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="day" />

                  <YAxis />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="sales"
                    name="Predicted Demand"
                    stroke="#2563eb"
                    strokeWidth={3}
                    activeDot={{ r: 7 }}
                  />

                </LineChart>
              </ResponsiveContainer>
            </div>

            <h3 className="daily-predictions-title">
              Daily Predictions
            </h3>

            {forecastData.map((day, index) => (
              <div className="forecast-day-row" key={index}>
                <span>{day.day}</span>
                <strong>{day.sales.toFixed(2)} units</strong>
              </div>
            ))}

          </div>

          <div className="restock-recommendation">

            {recommendedStock > 0 ? (
              <>
                <h2>Restocking Recommendation</h2>

                <p>
                  Your current stock may not cover the predicted
                  demand for the next 7 days.
                </p>

                <h1>
                  Consider purchasing {recommendedStock} additional units.
                </h1>
              </>
            ) : (
              <>
                <h2>Stock Level Looks Sufficient</h2>

                <p>
                  Your current stock appears sufficient to cover
                  the predicted demand for the next 7 days.
                </p>
              </>
            )}

            <small>
              Estimate based on 7-day predicted demand minus current stock.
              It does not yet include safety stock or supplier lead time.
            </small>

          </div>

        </>
      )}

      {!loading && forecastData.length === 0 && !error && (
        <div className="dashboard-section forecast-message">

          <h2>Ready to Forecast</h2>

          <p>
            Select a store and any product from the catalog,
            then generate a forecast to view its predicted demand
            and restocking recommendation.
          </p>

        </div>
      )}

    </div>
  );
}

export default Forecast;
