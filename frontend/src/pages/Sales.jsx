
import { useState, useEffect } from "react";
import { useStore } from "../context/StoreContext";

function Sales() {
  const { products, sales, recordSale, revenue } = useStore();

  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [processing, setProcessing] = useState(false);

  // Automatically select a product with available stock
  useEffect(() => {
    const currentProduct = products.find(
      (p) => String(p.id) === selectedProduct && p.stock > 0
    );

    if (!currentProduct) {
      const firstAvailable = products.find((p) => p.stock > 0);
      setSelectedProduct(firstAvailable ? String(firstAvailable.id) : "");
    }
  }, [products, selectedProduct]);

  const product = products.find(
    (p) => String(p.id) === selectedProduct
  );

  const qty = Number(quantity);
  const total = product ? product.price * qty : 0;

  const totalTransactions = sales.length;

  const productsSold = sales.reduce(
    (sum, sale) => sum + Number(sale.quantity || 0),
    0
  );

  const averageSale =
    totalTransactions > 0 ? revenue / totalTransactions : 0;

  async function handleSale(e) {
    e.preventDefault();

    if (
      !product ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > product.stock
    ) {
      alert("Invalid quantity or insufficient stock!");
      return;
    }

    setProcessing(true);

    try {
      await recordSale(selectedProduct, qty);

      alert("Sale completed successfully!");
      setQuantity("1");
    } catch (error) {
      alert(error.message || "Unable to complete sale!");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="sales-page modern-sales">

      {/* PAGE HEADER */}
      <div className="modern-sales-header">
        <div>
          <span className="sales-eyebrow">SALES & TRANSACTIONS</span>
          <h1>Sales Management</h1>
          <p>Manage transactions and keep track of your store revenue.</p>
        </div>

        <div className="sales-header-badge">
          <span className="sales-live-dot"></span>
          Sales Overview
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="sales-stats modern-sales-stats">

        <div className="sales-stat modern-sales-stat">
          <div className="sales-stat-top">
            <p>Total Transactions</p>
            <div className="sales-stat-icon sales-icon-blue">↗</div>
          </div>
          <h2>{totalTransactions}</h2>
          <small>Recorded sales transactions</small>
        </div>

        <div className="sales-stat modern-sales-stat">
          <div className="sales-stat-top">
            <p>Total Revenue</p>
            <div className="sales-stat-icon sales-icon-green">₹</div>
          </div>
          <h2>₹{revenue.toLocaleString("en-IN")}</h2>
          <small>Total revenue generated</small>
        </div>

        <div className="sales-stat modern-sales-stat">
          <div className="sales-stat-top">
            <p>Products Sold</p>
            <div className="sales-stat-icon sales-icon-purple">▦</div>
          </div>
          <h2>{productsSold}</h2>
          <small>Total units sold</small>
        </div>

        <div className="sales-stat modern-sales-stat">
          <div className="sales-stat-top">
            <p>Average Transaction</p>
            <div className="sales-stat-icon sales-icon-orange">₹</div>
          </div>
          <h2>₹{averageSale.toLocaleString("en-IN", {
            maximumFractionDigits: 2
          })}</h2>
          <small>Average revenue per transaction</small>
        </div>

      </div>

      {/* POINT OF SALE */}
      <div className="dashboard-section modern-pos-section">

        <div className="modern-section-heading">
          <div className="pos-heading-icon">▣</div>
          <div>
            <h2>Point of Sale</h2>
            <p>Choose a product and enter the quantity to complete a sale.</p>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="sales-empty-state">
            <div className="sales-empty-icon">▦</div>
            <h3>No products available</h3>
            <p>Add products to your Inventory before recording a sale.</p>
          </div>
        ) : !product && products.every((p) => p.stock <= 0) ? (
          <div className="sales-empty-state">
            <div className="sales-empty-icon">!</div>
            <h3>All products are out of stock</h3>
            <p>Restock a product in Inventory before recording a sale.</p>
          </div>
        ) : (
          <form className="sales-form modern-sales-form" onSubmit={handleSale}>

            <div className="sales-field">
              <label>Select Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => {
                  setSelectedProduct(e.target.value);
                  setQuantity("1");
                }}
                required
              >
                <option value="">Choose a product</option>

                {products.map((p) => (
                  <option
                    key={p.id}
                    value={String(p.id)}
                    disabled={p.stock <= 0}
                  >
                    {p.name} {p.stock <= 0 ? "(Out of Stock)" : `(Stock: ${p.stock})`}
                  </option>
                ))}
              </select>
            </div>

            {product && (
              <>
                <div className="sales-field sales-info-field">
                  <label>Available Stock</label>
                  <div className="sales-field-value">
                    <strong>{product.stock}</strong>
                    <span>units available</span>
                  </div>
                </div>

                <div className="sales-field sales-info-field">
                  <label>Unit Selling Price</label>
                  <div className="sales-field-value">
                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                    <span>per unit</span>
                  </div>
                </div>

                <div className="sales-field">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                  {Number.isInteger(qty) && qty > product.stock && (
                    <small className="sales-validation">
                      Quantity exceeds available stock.
                    </small>
                  )}
                </div>

                <div className="sale-total modern-sale-total">
                  <div>
                    <span>Order Total</span>
                    <small>{qty > 0 ? `${qty} unit(s) selected` : "Enter a valid quantity"}</small>
                  </div>
                  <h2>₹{total.toLocaleString("en-IN")}</h2>
                </div>

                <button
                  type="submit"
                  className="record-sale-btn modern-record-sale-btn"
                  disabled={
                    processing ||
                    !Number.isInteger(qty) ||
                    qty < 1 ||
                    qty > product.stock
                  }
                >
                  {processing ? "Processing Sale..." : "✓ Complete Sale"}
                </button>
              </>
            )}

          </form>
        )}
      </div>

      {/* RECENT SALES */}
      <div className="dashboard-section modern-recent-sales">

        <div className="modern-section-heading recent-sales-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Review the sales recorded in your store.</p>
          </div>

          <span className="transaction-count">
            {sales.length} transactions
          </span>
        </div>

        <div className="table-wrapper modern-sales-table-wrapper">
          <table className="sales-table modern-sales-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Total Amount</th>
                <th>Transaction Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td>
                    <div className="sales-product-cell">
                      <div className="sales-product-avatar">
                        {sale.name?.charAt(0)?.toUpperCase() || "P"}
                      </div>
                      <strong>{sale.name}</strong>
                    </div>
                  </td>

                  <td>{sale.quantity} units</td>

                  <td>
                    <strong className="sales-amount">
                      ₹{sale.total.toLocaleString("en-IN")}
                    </strong>
                  </td>

                  <td>{sale.date}</td>

                  <td>
                    <span className="sale-status-badge">
                      <span></span>
                      Completed
                    </span>
                  </td>
                </tr>
              ))}

              {sales.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-sales modern-empty-sales">
                    <div className="sales-empty-icon">▦</div>
                    <strong>No transactions yet</strong>
                    <p>Your completed sales will appear here.</p>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="sales-table-footer">
          Showing <strong>{sales.length}</strong> recorded transactions
        </div>

      </div>

    </div>
  );
}

export default Sales;
