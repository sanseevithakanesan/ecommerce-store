'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FaBox, 
  FaExclamationTriangle, 
  FaTimesCircle, 
  FaRupeeSign,
  FaSearch,
  FaFilter,
  FaPlus,
  FaMinus,
  FaEdit,
  FaHistory,
  FaUpload,
  FaTrash,
  FaPrint
} from 'react-icons/fa';

// Database Types matching your schema
interface Product {
  id: number;
  title: string;
  slug: string;
  price: number;
  discount: number;
  stock: number;
  low_stock_alert: number;
  sku: string;
  brand: string;
  short_description: string;
  description: string;
  images: string; // JSON string
  category_id: number;
  rating: number;
  reviews_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category_name?: string;
}

interface StockHistory {
  id: number;
  product_id: number;
  change_qty: number;
  reason: 'ORDER' | 'ADMIN_UPDATE' | 'RETURN' | 'CANCELLED' | 'PURCHASE';
  reference_id: number | null;
  notes: string | null;
  created_by: number | null;
  created_at: string;
  product_title?: string;
  created_by_name?: string;
}

interface StockAdjustment {
  product_id: number;
  change_qty: number;
  reason: 'PURCHASE' | 'ADMIN_UPDATE' | 'DAMAGE' | 'RETURN' | 'OTHER';
  notes: string;
}

export default function StockManagementPage() {
  // States
  const [products, setProducts] = useState<Product[]>([]);
  const [stockHistory, setStockHistory] = useState<StockHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<string>('all');
  
  // Modals
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const router = useRouter();
  // Forms
  const [adjustment, setAdjustment] = useState<StockAdjustment>({
    product_id: 0,
    change_qty: 1,
    reason: 'PURCHASE',
    notes: ''
  });

  // Fetch products from database
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/admin/products');
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Failed to load products. Please check your database connection.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch stock history
  const fetchStockHistory = async (productId?: number) => {
    try {
      const url = productId 
        ? `/api/stock?product_id=${productId}`
        : '/api/stock';
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setStockHistory(data);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchStockHistory();
  }, []);

  // Get unique categories from products
  const categories = ['all', ...new Set(products
    .map(p => p.category_name)
    .filter((name): name is string => Boolean(name)))];

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || product.category_name === categoryFilter;
    
    const matchesStock = 
      stockFilter === 'all' ? true :
      stockFilter === 'out' ? product.stock === 0 :
      stockFilter === 'low' ? product.stock <= product.low_stock_alert && product.stock > 0 :
      stockFilter === 'healthy' ? product.stock > product.low_stock_alert : true;
    
    return matchesSearch && matchesCategory && matchesStock;
  });

  // Calculate stats based on your DB schema
  const stats = {
    totalProducts: products.length,
    outOfStock: products.filter(p => p.stock === 0).length,
    lowStock: products.filter(p => p.stock > 0 && p.stock <= p.low_stock_alert).length,
    totalStockValue: products.reduce((sum, p) => sum + (p.stock * p.price), 0),
    activeProducts: products.filter(p => p.is_active).length,
  };

  // Open adjust modal
  const openAdjustModal = (product: Product) => {
    setSelectedProduct(product);
    setAdjustment({
      product_id: product.id,
      change_qty: 1,
      reason: 'PURCHASE',
      notes: ''
    });
    setShowAdjustModal(true);
  };

  // Handle stock adjustment
  const handleAdjustStock = async () => {
    if (!selectedProduct || adjustment.change_qty === 0) {
      alert('Please enter a valid quantity');
      return;
    }
    console.log('adjustment',adjustment)

    try {
      const response = await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adjustment)
      });

      if (response.ok) {
        alert('Stock updated successfully');
        setShowAdjustModal(false);
        fetchProducts();
        fetchStockHistory();
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to update stock');
      }
    } catch (error) {
      console.error('Error adjusting stock:', error);
      alert('Failed to update stock');
    }
  };

  // Quick stock actions
  const handleQuickAction = async (productId: number, action: 'increase' | 'decrease' | 'zero') => {
    try {
      let change_qty = 0;
      const product = products.find(p => p.id === productId);
      
      if (!product) return;

      switch (action) {
        case 'increase': 
          change_qty = 1; 
          break;
        case 'decrease': 
          if (product.stock <= 0) {
            alert('Stock is already 0');
            return;
          }
          change_qty = -1; 
          break;
        case 'zero': 
          if (!confirm(`Set "${product.title}" stock to 0? This cannot be undone.`)) {
            return;
          }
          change_qty = -product.stock;
          break;
      }

      const response = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          change_qty: change_qty,
          reason: 'ADMIN_UPDATE',
          notes: `Quick ${action} action`
        })
      });

      if (response.ok) {
        fetchProducts();
        fetchStockHistory(productId);
      }
    } catch (error) {
      console.error('Error in quick action:', error);
      alert('Failed to update stock');
    }
  };

  // View product history
  const viewProductHistory = (product: Product) => {
    setSelectedProduct(product);
    fetchStockHistory(product.id);
    setShowHistoryModal(true);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Get stock status
  const getStockStatus = (product: Product) => {
    if (product.stock === 0) {
      return { 
        class: 'danger', 
        label: 'Out of Stock', 
        icon: <FaTimesCircle />,
        bgClass: 'bg-danger'
      };
    } else if (product.stock <= product.low_stock_alert) {
      return { 
        class: 'warning', 
        label: 'Low Stock', 
        icon: <FaExclamationTriangle />,
        bgClass: 'bg-warning'
      };
    } else {
      return { 
        class: 'success', 
        label: 'In Stock', 
        icon: <FaBox />,
        bgClass: 'bg-success'
      };
    }
  };

  // Get image URL from JSON string
  const getProductImage = (imagesString: string) => {
    try {
      const images = JSON.parse(imagesString);
      return images[0] || '/placeholder.jpg';
    } catch {
      return '/placeholder.jpg';
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading stock data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <div>
          <h1 className="h2 mb-1">Stock Management</h1>
          <p className="text-muted mb-0">Manage inventory levels and track stock movements</p>
        </div>
        <div className="mt-3 mt-md-0">
           <button
          className="btn btn-primary me-2"
          onClick={() => router.push('/admin/products/create')}
        >
          <FaPlus className="me-2" />
          Add New Product
        </button>
          <button
            className="btn btn-outline-secondary"
            onClick={() => window.print()}
          >
            <FaPrint className="me-2" />
            Print Report
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger mb-4" role="alert">
          <FaExclamationTriangle className="me-2" />
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-primary shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Products</h6>
                  <h3 className="mb-0">{stats.totalProducts}</h3>
                  <small className="text-muted">{stats.activeProducts} active</small>
                </div>
                <div className="bg-primary text-white rounded-circle p-3">
                  <FaBox size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-warning shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Low Stock</h6>
                  <h3 className="mb-0">{stats.lowStock}</h3>
                  <small className="text-muted">Below alert level</small>
                </div>
                <div className="bg-warning text-white rounded-circle p-3">
                  <FaExclamationTriangle size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-danger shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Out of Stock</h6>
                  <h3 className="mb-0">{stats.outOfStock}</h3>
                  <small className="text-muted">Need restocking</small>
                </div>
                <div className="bg-danger text-white rounded-circle p-3">
                  <FaTimesCircle size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-success shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Stock Value</h6>
                  <h3 className="mb-0">{formatCurrency(stats.totalStockValue)}</h3>
                  <small className="text-muted">Current inventory value</small>
                </div>
                <div className="bg-success text-white rounded-circle p-3">
                  <FaRupeeSign size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text">
                  <FaSearch />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by product name, SKU, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div className="col-md-3">
              <div className="input-group">
                <span className="input-group-text">
                  <FaFilter />
                </span>
                <select
                  className="form-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.filter(c => c !== 'all').map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="col-md-3">
              <select
                className="form-select"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
              >
                <option value="all">All Stock Status</option>
                <option value="healthy">Healthy Stock</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </select>
            </div>
            
            <div className="col-md-2">
              <button 
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setStockFilter('all');
                }}
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Alert At</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => {
                    const status = getStockStatus(product);
                    const imageUrl = getProductImage(product.images);
                    
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={imageUrl}
                              alt={product.title}
                              className="rounded me-3"
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-medium">{product.title}</div>
                              <small className="text-muted">{product.brand}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <code>{product.sku || 'N/A'}</code>
                        </td>
                        <td>{product.category_name || 'Uncategorized'}</td>
                        <td>{formatCurrency(product.price)}</td>
                        <td>
                          <div className="fw-bold">{product.stock}</div>
                          <small className="text-muted">
                            Value: {formatCurrency(product.stock * product.price)}
                          </small>
                        </td>
                        <td>
                          <span className="badge bg-secondary">{product.low_stock_alert}</span>
                        </td>
                        <td>
                          <span className={`badge ${status.bgClass} text-white`}>
                            {status.icon}
                            <span className="ms-2">{status.label}</span>
                          </span>
                        </td>
                        <td className="text-center">
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => openAdjustModal(product)}
                              className="btn btn-outline-primary"
                              title="Adjust Stock"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => handleQuickAction(product.id, 'increase')}
                              className="btn btn-outline-success"
                              title="Increase by 1"
                            >
                              <FaPlus />
                            </button>
                            <button
                              onClick={() => handleQuickAction(product.id, 'decrease')}
                              className="btn btn-outline-warning"
                              title="Decrease by 1"
                              disabled={product.stock === 0}
                            >
                              <FaMinus />
                            </button>
                            <button
                              onClick={() => viewProductHistory(product)}
                              className="btn btn-outline-info"
                              title="View History"
                            >
                              <FaHistory />
                            </button>
                            <Link
                              href={`/admin/products/edit/${product.id}`}
                              className="btn btn-outline-secondary"
                              title="Edit Product"
                            >
                              <FaEdit />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-5">
                      <div className="text-muted">
                        <FaBox size={48} className="mb-3" />
                        <h5>No products found</h5>
                        <p>
                          {searchTerm || categoryFilter !== 'all' || stockFilter !== 'all' 
                            ? 'Try adjusting your filters.' 
                            : 'Add products to get started.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {showAdjustModal && selectedProduct && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Adjust Stock: {selectedProduct.title}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAdjustModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Current Stock</label>
                  <input
                    type="text"
                    className="form-control"
                    value={selectedProduct.stock}
                    disabled
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Adjustment Quantity</label>
                  <input
                    type="number"
                    className="form-control"
                    value={adjustment.change_qty}
                    onChange={(e) => setAdjustment({
                      ...adjustment,
                      change_qty: parseInt(e.target.value) || 0
                    })}
                    min="-1000"
                    max="1000"
                  />
                  <small className="text-muted">
                    Positive to increase, negative to decrease
                  </small>
                </div>

                <div className="mb-3">
                  <label className="form-label">Reason</label>
                  <select
                    className="form-select"
                    value={adjustment.reason}
                    onChange={(e) => setAdjustment({
                      ...adjustment,
                      reason: e.target.value as StockAdjustment['reason']
                    })}
                  >
                    <option value="PURCHASE">Purchase Inventory</option>
                    <option value="ADMIN_UPDATE">Manual Update</option>
                    <option value="DAMAGE">Damage/Loss</option>
                    <option value="RETURN">Customer Return</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={adjustment.notes}
                    onChange={(e) => setAdjustment({
                      ...adjustment,
                      notes: e.target.value
                    })}
                    placeholder="Add notes about this stock adjustment..."
                  ></textarea>
                </div>

                <div className="alert alert-info">
                  <strong>New Stock will be:</strong>{' '}
                  {selectedProduct.stock + adjustment.change_qty}
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAdjustModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAdjustStock}
                  disabled={adjustment.change_qty === 0}
                >
                  Update Stock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stock History Modal */}
      {showHistoryModal && selectedProduct && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Stock History: {selectedProduct.title}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowHistoryModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="table-responsive">
                  <table className="table table-sm">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Type</th>
                        <th>Quantity Change</th>
                        <th>Reason</th>
                        <th>Notes</th>
                        <th>Performed By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stockHistory.length > 0 ? (
                        stockHistory.map((record) => (
                          <tr key={record.id}>
                            <td>{new Date(record.created_at).toLocaleString()}</td>
                            <td>
                              <span className={`badge ${
                                record.reason === 'PURCHASE' ? 'bg-success' :
                                record.reason === 'RETURN' ? 'bg-info' :
                                record.reason === 'ORDER' ? 'bg-danger' :
                                'bg-warning'
                              }`}>
                                {record.reason.replace('_', ' ')}
                              </span>
                            </td>
                            <td className={`fw-bold ${
                              record.change_qty > 0 ? 'text-success' : 'text-danger'
                            }`}>
                              {record.change_qty > 0 ? '+' : ''}{record.change_qty}
                            </td>
                            <td>{record.reason}</td>
                            <td><small>{record.notes || '-'}</small></td>
                            <td>
                              <small>{record.created_by_name || 'System'}</small>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center py-5 text-muted">
                            <FaHistory size={32} className="mb-3" />
                            <p>No stock history found for this product.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowHistoryModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}