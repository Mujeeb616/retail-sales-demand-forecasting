
import { useState } from "react";
import { useStore } from "../context/StoreContext";
import { productCatalog } from "../data/productCatalog";

const emptyForm = {
  forecastItemId: "",
  name: "",
  category: "",
  sku: "",
  stock: "",
  price: "",
  purchaseCost: "",
};

function generateSKU(product) {
  if (!product) return "";

  const prefixes = {
    Electronics: "ELE",
    Accessories: "ACC",
    Clothing: "CLO",
    Footwear: "FOO",
    Groceries: "GRO",
    "Home Essentials": "HOM",
    Appliances: "APP",
    Furniture: "FUR",
    Stationery: "STA",
    "Personal Care": "PER",
    Household: "HOU",
  };

  const prefix = prefixes[product.category] || "PRD";
  return `${prefix}${String(product.id).padStart(3, "0")}`;
}

function Inventory() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Restock modal states
  const [restockProduct, setRestockProduct] = useState(null);
  const [restockQuantity, setRestockQuantity] = useState("");
  const [restockLoading, setRestockLoading] = useState(false);
  const [restockError, setRestockError] = useState("");

  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock <= 10
  ).length;

  const outOfStock = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  const totalUnits = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const filteredProducts = products.filter((product) => {
    const searchTerm = search.toLowerCase();

    return (
      String(product.name || "").toLowerCase().includes(searchTerm) ||
      String(product.sku || "").toLowerCase().includes(searchTerm) ||
      String(product.category || "").toLowerCase().includes(searchTerm)
    );
  });

  function handleProductSelect(e) {
    const selectedId = Number(e.target.value);

    const selectedProduct = productCatalog.find(
      (item) => item.id === selectedId
    );

    if (!selectedProduct) {
      setForm({ ...form, ...emptyForm });
      return;
    }

    setForm({
      ...form,
      forecastItemId: selectedProduct.id,
      name: selectedProduct.name,
      category: selectedProduct.category,
      sku: generateSKU(selectedProduct),
    });
  }

  function closeForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.forecastItemId) {
      alert("Please select a product.");
      return;
    }

    const productData = {
      ...form,
      forecastItemId: Number(form.forecastItemId),
      stock: Number(form.stock),
      price: Number(form.price),
      purchaseCost: Number(form.purchaseCost),
    };

    try {
      if (editingId !== null) {
        await updateProduct(editingId, productData);
      } else {
        const existingProduct = products.find(
          (product) =>
            Number(product.forecastItemId) ===
            Number(productData.forecastItemId)
        );

        if (existingProduct) {
          alert("This product already exists. Use the Restock button instead.");
          return;
        }

        await addProduct(productData);
      }

      closeForm();
    } catch (error) {
      alert(error.message || "Unable to save product.");
    }
  }

  function handleEdit(product) {
    setForm({
      forecastItemId: product.forecastItemId
        ? String(product.forecastItemId)
        : "",
      name: product.name,
      category: product.category,
      sku: product.sku,
      stock: String(product.stock),
      price: String(product.price),
      purchaseCost: String(product.purchaseCost ?? ""),
    });

    setEditingId(product.id);
    setShowForm(true);
  }

  // Open custom restock modal
  function handleRestock(product) {
    setRestockProduct(product);
    setRestockQuantity("");
    setRestockError("");
  }

  // Close custom restock modal
  function closeRestockModal() {
    if (restockLoading) return;

    setRestockProduct(null);
    setRestockQuantity("");
    setRestockError("");
  }

  // Save additional stock
  async function submitRestock(e) {
    e.preventDefault();

    const amount = Number(restockQuantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      setRestockError("Enter a valid positive whole number.");
      return;
    }

    setRestockLoading(true);
    setRestockError("");

    try {
      await updateProduct(restockProduct.id, {
        name: restockProduct.name,
        category: restockProduct.category,
        sku: restockProduct.sku,
        forecastItemId: Number(restockProduct.forecastItemId),
        purchaseCost: Number(restockProduct.purchaseCost),
        price: Number(restockProduct.price),
        stock: Number(restockProduct.stock) + amount,
      });

      setRestockProduct(null);
      setRestockQuantity("");
    } catch (error) {
      setRestockError(error.message || "Unable to restock product.");
    } finally {
      setRestockLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await deleteProduct(id);
    } catch (error) {
      alert(error.message || "Unable to delete product.");
    }
  }

  return (
    <div className="inventory-page modern-inventory">

      {/* PAGE HEADER */}
      <div className="inventory-header modern-inventory-header">
        <div>
          <span className="inventory-eyebrow">STORE MANAGEMENT</span>
          <h1>Inventory Management</h1>
          <p>Manage products, monitor stock and keep your inventory organized.</p>
        </div>

        <button
          className="add-product-btn modern-add-btn"
          onClick={() => {
            if (showForm) {
              closeForm();
            } else {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }
          }}
        >
          <span>{showForm ? "×" : "+"}</span>
          {showForm ? "Close Form" : "Add Product"}
        </button>
      </div>

      {/* INVENTORY SUMMARY */}
      <div className="inventory-stats modern-inventory-stats">

        <div className="inventory-stat modern-inventory-stat">
          <div className="inventory-stat-top">
            <span>Total Products</span>
            <div className="inventory-stat-icon inventory-blue">▣</div>
          </div>
          <h2>{products.length}</h2>
          <small>Products in your inventory</small>
        </div>

        <div className="inventory-stat modern-inventory-stat">
          <div className="inventory-stat-top">
            <span>Total Stock Units</span>
            <div className="inventory-stat-icon inventory-purple">▤</div>
          </div>
          <h2>{totalUnits.toLocaleString("en-IN")}</h2>
          <small>Total available quantity</small>
        </div>

        <div className="inventory-stat modern-inventory-stat">
          <div className="inventory-stat-top">
            <span>Low Stock Products</span>
            <div className="inventory-stat-icon inventory-orange">!</div>
          </div>
          <h2 className="low-stock-number">{lowStock}</h2>
          <small>Products with 1–10 units remaining</small>
        </div>

        <div className="inventory-stat modern-inventory-stat">
          <div className="inventory-stat-top">
            <span>Out of Stock</span>
            <div className="inventory-stat-icon inventory-red">!</div>
          </div>
          <h2 className="out-stock-number">{outOfStock}</h2>
          <small>Products needing replenishment</small>
        </div>

      </div>

      {/* ADD / EDIT PRODUCT FORM */}
      {showForm && (
        <div className="dashboard-section modern-inventory-form">

          <div className="inventory-form-heading">
            <div>
              <span className="inventory-eyebrow">PRODUCT DETAILS</span>
              <h2>
                {editingId !== null ? "Edit Product" : "Add New Product"}
              </h2>
              <p>Enter the product details below.</p>
            </div>
          </div>

          <form className="product-form modern-product-form" onSubmit={handleSubmit}>

            <div>
              <label>Select Product</label>
              <select
                value={form.forecastItemId}
                onChange={handleProductSelect}
                required
                disabled={editingId !== null}
              >
                <option value="">Choose a product</option>
                {productCatalog.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Product Name</label>
              <input
                value={form.name}
                placeholder="Automatically filled"
                readOnly
              />
            </div>

            <div>
              <label>Category</label>
              <input
                value={form.category}
                placeholder="Automatically filled"
                readOnly
              />
            </div>

            <div>
              <label>SKU</label>
              <input
                value={form.sku}
                placeholder="Automatically generated"
                readOnly
              />
            </div>

            <div>
              <label>Forecast Item ID</label>
              <input value={form.forecastItemId} readOnly />
            </div>

            <div>
              <label>Stock Quantity</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) =>
                  setForm({ ...form, stock: e.target.value })
                }
                placeholder="Enter stock quantity"
                required
              />
            </div>

            <div>
              <label>Purchase Cost (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.purchaseCost}
                onChange={(e) =>
                  setForm({ ...form, purchaseCost: e.target.value })
                }
                placeholder="Enter purchase cost"
                required
              />
            </div>

            <div>
              <label>Selling Price (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                placeholder="Enter selling price"
                required
              />
            </div>

            <div className="product-form-actions modern-form-actions">
              <button type="submit" className="save-product-btn">
                {editingId !== null ? "Update Product" : "Save Product"}
              </button>

              <button
                type="button"
                className="cancel-product-btn"
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* PRODUCT TABLE */}
      <div className="dashboard-section modern-inventory-table-section">

        <div className="inventory-table-header modern-table-header">
          <div>
            <span className="inventory-eyebrow">YOUR PRODUCTS</span>
            <h2>Product Inventory</h2>
            <p>View, search and manage all your products.</p>
          </div>

          <div className="modern-inventory-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper modern-table-wrapper">
          <table className="inventory-table modern-inventory-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Forecast ID</th>
                <th>Stock</th>
                <th>Purchase Cost</th>
                <th>Selling Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="inventory-product-name">
                      <div className="inventory-product-avatar">
                        {String(product.name || "P").charAt(0).toUpperCase()}
                      </div>
                      <strong>{product.name}</strong>
                    </div>
                  </td>

                  <td>
                    <span className="inventory-sku">{product.sku}</span>
                  </td>

                  <td>{product.category}</td>

                  <td>{product.forecastItemId || "Not assigned"}</td>

                  <td>
                    <strong className="inventory-stock-value">
                      {product.stock}
                    </strong>
                  </td>

                  <td>
                    ₹{Number(product.purchaseCost ?? 0).toLocaleString("en-IN")}
                  </td>

                  <td>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span
                      className={`stock-badge modern-stock-badge ${
                        product.stock === 0
                          ? "out"
                          : product.stock <= 10
                          ? "low"
                          : "healthy"
                      }`}
                    >
                      <span className="status-dot"></span>
                      {product.stock === 0
                        ? "Out of Stock"
                        : product.stock <= 10
                        ? "Low Stock"
                        : "In Stock"}
                    </span>
                  </td>

                  <td>
                    <div className="product-actions modern-product-actions">
                      <button
                        className="edit-product-btn"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="restock-product-btn"
                        onClick={() => handleRestock(product)}
                      >
                        Restock
                      </button>

                      <button
                        className="delete-product-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="9" className="empty-inventory modern-empty-inventory">
                    <div className="inventory-empty-icon">⌕</div>
                    <strong>No products found</strong>
                    <p>
                      {search
                        ? "Try searching with another product name or SKU."
                        : "Add your first product to get started."}
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="inventory-table-footer">
          Showing <strong>{filteredProducts.length}</strong> of{" "}
          <strong>{products.length}</strong> products
        </div>

      </div>

      {/* CUSTOM RESTOCK MODAL */}
      {restockProduct && (
        <div
          className="restock-modal-overlay"
          onClick={closeRestockModal}
        >
          <div
            className="restock-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="restock-modal-header">
              <div>
                <span className="inventory-eyebrow">INVENTORY UPDATE</span>
                <h2>Restock Product</h2>
              </div>

              <button
                type="button"
                className="restock-close-btn"
                onClick={closeRestockModal}
                disabled={restockLoading}
              >
                ×
              </button>
            </div>

            <div className="restock-product-info">
              <div className="restock-product-avatar">
                {String(restockProduct.name || "P").charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{restockProduct.name}</strong>
                <p>{restockProduct.category}</p>
              </div>
            </div>

            <div className="restock-current-stock">
              <span>Current Stock</span>
              <strong>{restockProduct.stock} units</strong>
            </div>

            <form onSubmit={submitRestock}>
              <label htmlFor="restock-quantity">
                Additional Stock Quantity
              </label>

              <input
                id="restock-quantity"
                type="number"
                min="1"
                step="1"
                placeholder="Enter quantity to add"
                value={restockQuantity}
                onChange={(e) => setRestockQuantity(e.target.value)}
                disabled={restockLoading}
                autoFocus
                required
              />

              {restockError && (
                <p className="restock-error">{restockError}</p>
              )}

              <div className="restock-modal-actions">
                <button
                  type="button"
                  className="restock-cancel-btn"
                  onClick={closeRestockModal}
                  disabled={restockLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="restock-confirm-btn"
                  disabled={restockLoading}
                >
                  {restockLoading ? "Updating..." : "Confirm Restock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Inventory;
