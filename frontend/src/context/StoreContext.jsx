
import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

const StoreContext = createContext();

const PRODUCT_API = "http://localhost:5000/api/products";
const SALES_API = "http://localhost:5000/api/sales";

function formatProduct(product) {
  return {
    ...product,
    id: product._id,
    stock: Number(product.stock),
    price: Number(product.price),
    purchaseCost: Number(product.purchaseCost),
    forecastItemId: Number(product.forecastItemId)
  };
}

function formatSale(sale) {
  return {
    ...sale,
    id: sale._id,
    productId: String(sale.productId),
    name: sale.productName,
    total: Number(sale.total),
    quantity: Number(sale.quantity),
    profit: Number(sale.profit),
    date: new Date(sale.date).toLocaleString("en-IN")
  };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  // LOAD PRODUCTS AND SALES FROM MONGODB
  useEffect(() => {
    async function loadStoreData() {
      try {
        const [productResponse, salesResponse] = await Promise.all([
          fetch(PRODUCT_API),
          fetch(SALES_API)
        ]);

        if (!productResponse.ok || !salesResponse.ok) {
          throw new Error("Could not load store data");
        }

        const [productData, salesData] = await Promise.all([
          productResponse.json(),
          salesResponse.json()
        ]);

        setProducts(productData.map(formatProduct));
        setSales(salesData.map(formatSale));
        setProductError("");
      } catch (error) {
        console.error("Store loading error:", error);
        setProductError(error.message);
      } finally {
        setLoadingProducts(false);
      }
    }

    loadStoreData();
  }, []);

  // ADD PRODUCT
  async function addProduct(product) {
    const response = await fetch(PRODUCT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...product,
        stock: Number(product.stock),
        price: Number(product.price),
        purchaseCost: Number(product.purchaseCost),
        forecastItemId: Number(product.forecastItemId)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not add product");
    }

    const newProduct = formatProduct(data);
    setProducts(prev => [...prev, newProduct]);

    return newProduct;
  }

  // UPDATE PRODUCT
  
async function updateProduct(id, updatedProduct) {
  const payload = { ...updatedProduct };

  // Convert numeric fields only when they are provided
  ["stock", "price", "purchaseCost", "forecastItemId"].forEach(
    (field) => {
      if (payload[field] !== undefined) {
        payload[field] = Number(payload[field]);
      }
    }
  );

  const response = await fetch(`${PRODUCT_API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Could not update product");
  }

  // Merge updated backend data with the existing product
  setProducts((prev) =>
    prev.map((product) => {
      if (String(product.id) === String(id)) {
        return formatProduct({
          ...product,
          ...data,
        });
      }

      return product;
    })
  );

  return formatProduct(data);
}


  // DELETE PRODUCT
  async function deleteProduct(id) {
    const response = await fetch(`${PRODUCT_API}/${id}`, {
      method: "DELETE"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not delete product");
    }

    setProducts(prev =>
      prev.filter(product => String(product.id) !== String(id))
    );

    return true;
  }

  // RECORD SALE IN MONGODB
  async function recordSale(productId, quantity) {
    const response = await fetch(SALES_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: String(productId),
        quantity: Number(quantity)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to complete sale");
    }

    const updatedProduct = formatProduct(data.updatedProduct);
    const newSale = formatSale(data.sale);

    setProducts(prev =>
      prev.map(product =>
        String(product.id) === String(updatedProduct.id)
          ? updatedProduct
          : product
      )
    );

    setSales(prev => [newSale, ...prev]);

    return true;
  }

  const revenue = sales.reduce(
    (sum, sale) => sum + sale.total,
    0
  );

  const profit = sales.reduce(
    (sum, sale) => sum + Number(sale.profit || 0),
    0
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        sales,
        revenue,
        profit,
        loadingProducts,
        productError,
        addProduct,
        updateProduct,
        deleteProduct,
        recordSale
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
