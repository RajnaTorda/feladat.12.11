import { useState, useEffect } from 'react';

const API_BASE_URL = 'https://localhost:7242/api';

function CartPanel() {
  const [cartItems, setCartItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Customer form state
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [customerName, setCustomerName] = useState('');
  
  // Product form state
  const [editingProduct, setEditingProduct] = useState(null);
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');

  // Fetch cart items
  const fetchCart = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/Cart`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch cart');
      const data = await response.json();
      setCartItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/Customers`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch customers');
      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  };
  // Fetch products
  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/Products`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch products');
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  // Delete customer
  const deleteCustomer = async (id) => {
    if (!confirm('Biztosan törli ezt a vásárlót?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/Customers/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete customer');
      alert('Vásárló törölve');
      fetchCustomers();
      fetchCart(); // Refresh cart as well
    } catch (err) {
      alert('Hiba történt a törlés során: ' + err.message);
    }
  };

  // Update customer
  const updateCustomer = async (id) => {
    if (!customerName.trim()) {
      alert('A név nem lehet üres');
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/Customers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, name: customerName }),
      });
      if (!response.ok) throw new Error('Failed to update customer');
      alert('Vásárló módosítva');
      setEditingCustomer(null);
      setCustomerName('');
      fetchCustomers();
    } catch (err) {
      alert('Hiba történt a módosítás során: ' + err.message);
    }
  };

  // Delete product
  const deleteProduct = async (id) => {
    if (!confirm('Biztosan törli ezt a terméket?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/Products/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete product');
      alert('Termék törölve');
      fetchProducts();
      fetchCart(); // Refresh cart as well
    } catch (err) {
      alert('Hiba történt a törlés során: ' + err.message);
    }
  };

  // Update product
  const updateProduct = async (id) => {
    if (!productName.trim()) {
      alert('A név nem lehet üres');
      return;
    }
    const price = parseFloat(productPrice);
    if (isNaN(price) || price <= 0) {
      alert('Érvényes árat adjon meg');
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/Products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, name: productName, price }),
      });
      if (!response.ok) throw new Error('Failed to update product');
      alert('Termék módosítva');
      setEditingProduct(null);
      setProductName('');
      setProductPrice('');
      fetchProducts();
      fetchCart(); // Refresh cart as well
    } catch (err) {
      alert('Hiba történt a módosítás során: ' + err.message);
    }
  };

  // Start editing customer
  const startEditCustomer = (customer) => {
    setEditingCustomer(customer.id);
    setCustomerName(customer.name);
  };

  // Cancel editing customer
  const cancelEditCustomer = () => {
    setEditingCustomer(null);
    setCustomerName('');
  };

  // Start editing product
  const startEditProduct = (product) => {
    setEditingProduct(product.id);
    setProductName(product.name);
    setProductPrice(product.price.toString());
  };

  // Cancel editing product
  const cancelEditProduct = () => {
    setEditingProduct(null);
    setProductName('');
    setProductPrice('');
  };

  // Load data on component mount
  useEffect(() => {
    fetchCart();
    fetchCustomers();
    fetchProducts();
  }, []);

  // Helper function to get customer name by id
  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.name : `Customer ${customerId}`;
  };

  // Helper function to get product details by id
  const getProductDetails = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? { name: product.name, price: product.price } : { name: `Product ${productId}`, price: 0 };
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Kosár Kezelő Panel</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={fetchCart}>Kosár Frissítése</button>
      </div>

      {loading && <p>Betöltés...</p>}
      {error && <p style={{ color: 'red' }}>Hiba: {error}</p>}

      <h2>Kosár Tételek</h2>
      {cartItems.length === 0 ? (
        <p>Nincs tétel a kosárban</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Vásárló</th>
              <th>Termék</th>
              <th>Ár</th>
              <th>Mennyiség</th>
              <th>Összesen</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map((item) => {
              const product = getProductDetails(item.productId);
              const total = product.price * item.quantity;
              return (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{getCustomerName(item.customerId)}</td>
                  <td>{product.name}</td>
                  <td>{product.price.toFixed(2)} Ft</td>
                  <td>{item.quantity}</td>
                  <td>{total.toFixed(2)} Ft</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}      <h2>Vásárlók</h2>
      {customers.length === 0 ? (
        <p>Nincs vásárló</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Név</th>
              <th>Műveletek</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>
                  {editingCustomer === customer.id ? (
                    <input 
                      type="text" 
                      value={customerName} 
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  ) : (
                    customer.name
                  )}
                </td>
                <td>
                  {editingCustomer === customer.id ? (
                    <>
                      <button onClick={() => updateCustomer(customer.id)}>Mentés</button>
                      <button onClick={cancelEditCustomer}>Mégse</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEditCustomer(customer)}>Módosítás</button>
                      <button onClick={() => deleteCustomer(customer.id)}>Törlés</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}      <h2>Termékek</h2>
      {products.length === 0 ? (
        <p>Nincs termék</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Név</th>
              <th>Ár</th>
              <th>Műveletek</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>
                  {editingProduct === product.id ? (
                    <input 
                      type="text" 
                      value={productName} 
                      onChange={(e) => setProductName(e.target.value)}
                    />
                  ) : (
                    product.name
                  )}
                </td>
                <td>
                  {editingProduct === product.id ? (
                    <input 
                      type="number" 
                      step="0.01"
                      value={productPrice} 
                      onChange={(e) => setProductPrice(e.target.value)}
                    />
                  ) : (
                    `${product.price.toFixed(2)} Ft`
                  )}
                </td>
                <td>
                  {editingProduct === product.id ? (
                    <>
                      <button onClick={() => updateProduct(product.id)}>Mentés</button>
                      <button onClick={cancelEditProduct}>Mégse</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEditProduct(product)}>Módosítás</button>
                      <button onClick={() => deleteProduct(product.id)}>Törlés</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default CartPanel;
