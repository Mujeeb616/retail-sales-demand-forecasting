import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useStore } from "../context/StoreContext";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

function Dashboard() {
  const {
    products,
    sales,
    revenue,
    profit,
    loadingProducts,
    productError,
  } = useStore();

  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock <= 10
  );

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) === 0
  );

  const outOfStock = outOfStockProducts.length;

  const salesData = useMemo(() => {
    const grouped = {};

    sales.forEach((sale) => {
      const day = sale.date.split(",")[0].trim();
      grouped[day] = (grouped[day] || 0) + Number(sale.total || 0);
    });

    return Object.entries(grouped)
      .map(([day, amount]) => ({ day, sales: amount }))
      .reverse()
      .slice(-7);
  }, [sales]);

  const productData = useMemo(() => {
    const grouped = {};

    sales.forEach((sale) => {
      const product = products.find(
        (item) => String(item.id) === String(sale.productId)
      );

      const category = product?.category || "Other";
      grouped[category] =
        (grouped[category] || 0) + Number(sale.total || 0);
    });

    return Object.entries(grouped).map(([name, amount]) => ({
      name,
      sales: amount,
    }));
  }, [sales, products]);

  if (loadingProducts) {
    return (
      <div className="dashboard dashboard-status">
        <div className="dashboard-status-card">
          <h2>Loading your dashboard...</h2>
          <p>Please wait while we fetch your store data.</p>
        </div>
      </div>
    );
  }

  if (productError) {
    return (
      <div className="dashboard dashboard-status">
        <div className="dashboard-status-card">
          <h2>Unable to load dashboard data</h2>
          <p>{productError}</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  return (
    <div className="dashboard modern-dashboard">

      {/* PAGE HEADER */}
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">STORE MANAGEMENT</span>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back! Here's what's happening with your store today.
          </p>
        </div>

        <div className="dashboard-live">
          <span className="live-dot"></span>
          Store Overview
        </div>
      </div>

      {/* STATISTICS */}
      <div className="stats-grid">

        <div className="stat-card revenue-card">
          <div className="stat-top">
            <p>Total Revenue</p>
            <div className="stat-icon blue">₹</div>
          </div>
          <h2>{formatCurrency(revenue)}</h2>
          <span>Revenue from recorded sales</span>
        </div>

        <div className="stat-card profit-card">
          <div className="stat-top">
            <p>Total Profit</p>
            <div className="stat-icon green">↗</div>
          </div>
          <h2>{formatCurrency(profit)}</h2>
          <span>Profit from recorded sales</span>
        </div>

        <div className="stat-card sales-card">
          <div className="stat-top">
            <p>Total Sales</p>
            <div className="stat-icon purple">▤</div>
          </div>
          <h2>{sales.length}</h2>
          <span>Recorded transactions</span>
        </div>

        <div className="stat-card products-card">
          <div className="stat-top">
            <p>Total Products</p>
            <div className="stat-icon orange">▣</div>
          </div>
          <h2>{products.length}</h2>
          <span>Products in inventory</span>
        </div>

        <div className="stat-card outstock-card">
          <div className="stat-top">
            <p>Out of Stock</p>
            <div className="stat-icon red">!</div>
          </div>
          <h2>{outOfStock}</h2>
          <span>Products requiring restocking</span>
        </div>

      </div>

      {/* SALES CHART */}
      <div className="dashboard-section modern-section">
        <div className="section-heading">
          <div>
            <h2>Recent Sales Overview</h2>
            <p>Track your store's sales performance.</p>
          </div>
          <span className="section-tag">Last 7 recorded days</span>
        </div>

        {salesData.length > 0 ? (
          <div className="modern-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={salesData}
                margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
              >
                <defs>
                  <linearGradient
                    id="modernSalesGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#3b82f6"
                      stopOpacity={0.28}
                    />
                    <stop
                      offset="95%"
                      stopColor="#3b82f6"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#edf1f7"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8491a5", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8491a5", fontSize: 12 }}
                  tickFormatter={(value) => `₹${value}`}
                />

                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value),
                    "Sales",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e8edf5",
                    boxShadow: "0 8px 25px rgba(15, 23, 42, 0.08)",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fill="url(#modernSalesGradient)"
                  activeDot={{
                    r: 6,
                    strokeWidth: 3,
                    stroke: "#ffffff",
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="dashboard-empty">
            <div className="empty-icon">↗</div>
            <h3>No sales data yet</h3>
            <p>Record your first sale to see your sales performance here.</p>
          </div>
        )}
      </div>

      {/* CATEGORY PERFORMANCE */}
      <div className="dashboard-section modern-section">
        <div className="section-heading">
          <div>
            <h2>Category Performance</h2>
            <p>Revenue generated by each product category.</p>
          </div>
        </div>

        {productData.length > 0 ? (
          <div className="modern-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={productData}
                margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
              >
                <CartesianGrid
                  stroke="#edf1f7"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8491a5", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8491a5", fontSize: 12 }}
                  tickFormatter={(value) => `₹${value}`}
                />

                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value),
                    "Sales",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e8edf5",
                    boxShadow: "0 8px 25px rgba(15, 23, 42, 0.08)",
                  }}
                />

                <Bar
                  dataKey="sales"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={65}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="dashboard-empty">
            <div className="empty-icon">▤</div>
            <h3>No category data available</h3>
            <p>Category performance will appear after recording sales.</p>
          </div>
        )}
      </div>

      {/* STOCK ALERTS */}
      <div className="dashboard-alert-grid">

        <div className="dashboard-section modern-section">
          <div className="section-heading">
            <div>
              <h2>Low Stock Alerts</h2>
              <p>Products that need attention.</p>
            </div>
            <span className="alert-count warning-count">
              {lowStock.length}
            </span>
          </div>

          {lowStock.length > 0 ? (
            <div className="alert-list">
              {lowStock.map((product) => (
                <div className="alert-row" key={product.id}>
                  <div className="alert-product">
                    <div className="alert-product-icon warning-icon">!</div>
                    <strong>{product.name}</strong>
                  </div>
                  <span className="alert-badge warning-badge">
                    {product.stock} units left
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty compact-empty">
              <h3>Inventory looks healthy</h3>
              <p>No low-stock products currently.</p>
            </div>
          )}
        </div>

        <div className="dashboard-section modern-section">
          <div className="section-heading">
            <div>
              <h2>Out of Stock Products</h2>
              <p>Products that need immediate restocking.</p>
            </div>
            <span className="alert-count danger-count">
              {outOfStock}
            </span>
          </div>

          {outOfStockProducts.length > 0 ? (
            <div className="alert-list">
              {outOfStockProducts.map((product) => (
                <div className="alert-row" key={product.id}>
                  <div className="alert-product">
                    <div className="alert-product-icon danger-icon">!</div>
                    <strong>{product.name}</strong>
                  </div>
                  <span className="alert-badge danger-badge">
                    Out of Stock
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty compact-empty">
              <h3>All products are available</h3>
              <p>No products are currently out of stock.</p>
            </div>
          )}
        </div>

      </div>

      {/* FORECAST BANNER */}
      <Link to="/forecast" className="forecast-banner">
  <div className="forecast-banner-icon">✦</div>

  <div>
    <span>AI-POWERED INSIGHTS</span>
    <h2>Plan ahead with demand forecasting</h2>
    <p>
      View predicted product demand and get restocking
      recommendations for the next 7 days.
    </p>
  </div>

  <div className="forecast-banner-arrow">→</div>
</Link>

    </div>
  );
}

export default Dashboard;
