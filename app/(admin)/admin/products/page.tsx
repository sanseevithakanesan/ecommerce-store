'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Database Product Type
interface Product {
  id: number;
  sku: string;
  title: string;
  description: string;
  price: number;
  compare_price: number;
  cost_price: number;
  stock_quantity: number;
  low_stock_alert: number;
  category_id: number;
  category_name: string;
  brand: string;
  weight: number;
  dimensions: string;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  image_url?: string;
  images?: string;
}

export default function ProductsPage() {
   const router = useRouter();
  // States
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(3);
  
  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  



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
      // console.error('Error fetching products:', error);
      // setError('Failed to load products');
      // setProducts(getMockProducts());
    } finally {
      setLoading(false);
    }
  };


  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || product.category_name === categoryFilter;
    
    const matchesStatus = 
      statusFilter === 'all' ? true :
      statusFilter === 'active' ? product.is_active :
      statusFilter === 'inactive' ? !product.is_active :
      statusFilter === 'featured' ? product.is_featured :
      statusFilter === 'lowstock' ? product.stock_quantity <= product.low_stock_alert :
      statusFilter === 'outofstock' ? product.stock_quantity === 0 : true;
    
    const matchesPrice = 
      (!priceRange.min || product.price >= parseFloat(priceRange.min)) &&
      (!priceRange.max || product.price <= parseFloat(priceRange.max));
    
    return matchesSearch && matchesCategory && matchesStatus && matchesPrice;
  });

  useEffect(() => {
    fetchProducts();
  }, [filteredProducts.length]);


  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);
  const categories = ['all', ...new Set(products.map(p => p.category_name).filter(Boolean))];


  const stats = {
    totalProducts: products.length,
    activeProducts: products.filter(p => p.is_active).length,
    featuredProducts: products.filter(p => p.is_featured).length,
    outOfStock: products.filter(p => p.stock_quantity === 0).length,
    totalValue: products.reduce((sum, p) => sum + (p.stock_quantity * p.cost_price), 0),
  };


  const handleDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    
    try {
      const response = await fetch(`/api/admin/test/${productToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productToDelete)
      });
      
      if (response.ok) {
      setShowDeleteModal(false);
      setProductToDelete(null);
      await fetchProducts();
      const updatedTotal = currentProducts.length - 1;
      const totalPages = Math.ceil(updatedTotal / itemsPerPage);
      if (currentPage > totalPages) {
       setCurrentPage(totalPages === 0 ? 1 : totalPages);
      }
        

      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  // Toggle product status
  const toggleProductStatus = async (productId: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/products/${productId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !currentStatus })
      });
      
      if (response.ok) {
        await fetchProducts();
        alert(`Product ${!currentStatus ? 'activated' : 'deactivated'} successfully!`);
      }
    } catch (error) {
      console.error('Error toggling product status:', error);
      alert('Failed to update product status');
    }
  };

  // Toggle featured status
  const toggleFeaturedStatus = async (productId: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/products/${productId}/featured`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_featured: !currentStatus })
      });
      
      if (response.ok) {
        await fetchProducts();
        alert(`Product ${!currentStatus ? 'added to' : 'removed from'} featured list!`);
      }
    } catch (error) {
      console.error('Error toggling featured status:', error);
      alert('Failed to update featured status');
    }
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
    if (product.stock_quantity === 0) {
      return { class: 'danger', label: 'Out of Stock', icon: 'bi-x-circle' };
    } else if (product.stock_quantity <= product.low_stock_alert) {
      return { class: 'warning', label: 'Low Stock', icon: 'bi-exclamation-triangle' };
    } else {
      return { class: 'success', label: 'In Stock', icon: 'bi-check-circle' };
    }
  };

  // Mock data fallback
  // const getMockProducts = (): Product[] => [
  //   {
  //     id: 1,
  //     sku: 'PROD-001',
  //     title: 'Wireless Headphones',
  //     description: 'Premium wireless headphones with noise cancellation',
  //     price: 2999,
  //     compare_price: 3499,
  //     cost_price: 1500,
  //     stock_quantity: 15,
  //     low_stock_alert: 5,
  //     category_id: 1,
  //     category_name: 'Electronics',
  //     brand: 'AudioTech',
  //     weight: 0.3,
  //     dimensions: '20x15x8 cm',
  //     is_featured: true,
  //     is_active: true,
  //     created_at: '2024-01-01T00:00:00Z',
  //     updated_at: '2024-01-15T10:30:00Z',
  //     image_url: '/placeholder.jpg',
  //     images: ['/placeholder.jpg']
  //   },
  //   {
  //     id: 2,
  //     sku: 'PROD-002',
  //     title: 'Smartphone Case',
  //     description: 'Durable case for latest smartphones',
  //     price: 499,
  //     compare_price: 699,
  //     cost_price: 150,
  //     stock_quantity: 3,
  //     low_stock_alert: 10,
  //     category_id: 2,
  //     category_name: 'Accessories',
  //     brand: 'CaseMaster',
  //     weight: 0.05,
  //     dimensions: '16x8x1 cm',
  //     is_featured: false,
  //     is_active: true,
  //     created_at: '2024-01-02T00:00:00Z',
  //     updated_at: '2024-01-14T14:20:00Z',
  //     image_url: '/placeholder.jpg',
  //     images: ['/placeholder.jpg']
  //   },
  //   {
  //     id: 3,
  //     sku: 'PROD-003',
  //     title: 'Laptop Backpack',
  //     description: 'Water-resistant laptop backpack with USB charging port',
  //     price: 1299,
  //     compare_price: 1599,
  //     cost_price: 600,
  //     stock_quantity: 25,
  //     low_stock_alert: 8,
  //     category_id: 3,
  //     category_name: 'Bags',
  //     brand: 'TravelPro',
  //     weight: 0.8,
  //     dimensions: '45x30x15 cm',
  //     is_featured: true,
  //     is_active: true,
  //     created_at: '2024-01-03T00:00:00Z',
  //     updated_at: '2024-01-13T09:15:00Z',
  //     image_url: '/placeholder.jpg',
  //     images: ['/placeholder.jpg']
  //   }
  // ];

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <div>
          <h1 className="h2 mb-1">Products Management</h1>
          <p className="text-muted mb-0">Manage your product catalog</p>
        </div>
        <div className="mt-3 mt-md-0">
          <Link
            href="/admin/products/create"
            className="btn btn-primary"
          >
            <i className="bi bi-plus-circle me-2"></i>
            Add New Product
          </Link>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger mb-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-primary">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Products</h6>
                  <h3 className="mb-0">{stats.totalProducts}</h3>
                </div>
                <div className="bg-primary text-white rounded-circle p-3">
                  <i className="bi bi-box fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-success">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Active Products</h6>
                  <h3 className="mb-0">{stats.activeProducts}</h3>
                </div>
                <div className="bg-success text-white rounded-circle p-3">
                  <i className="bi bi-check-circle fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-warning">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Featured Products</h6>
                  <h3 className="mb-0">{stats.featuredProducts}</h3>
                </div>
                <div className="bg-warning text-white rounded-circle p-3">
                  <i className="bi bi-star fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-danger">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Out of Stock</h6>
                  <h3 className="mb-0">{stats.outOfStock}</h3>
                </div>
                <div className="bg-danger text-white rounded-circle p-3">
                  <i className="bi bi-x-circle fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-2">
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
            <div className="col-md-2">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="featured">Featured</option>
                <option value="lowstock">Low Stock</option>
                <option value="outofstock">Out of Stock</option>
              </select>
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Min Price"
                value={priceRange.min}
                onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                min="0"
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                placeholder="Max Price"
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                min="0"
              />
            </div>
            <div className="col-md-1">
              <button 
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                  setPriceRange({ min: '', max: '' });
                }}
              >
                <i className="bi bi-x-circle"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Table Card */}
      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions{ currentProducts.length}</th>
                </tr>
              </thead>
              <tbody>
                {
                
                currentProducts.length > 0 ? 
                (
                  currentProducts.map((product) => {
                    const stockStatus = getStockStatus(product);
                    
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={product.images || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e'}
                              alt={product.title}
                              width={50}
                              height={50}
                              className="rounded me-3 object-fit-cover"
                              style={{ objectFit: 'cover' }}
                            />
                            <div>
                              <div className="fw-medium">{product.title}</div>
                              <small className="text-muted">{product.brand}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <code>{product.sku}</code>
                        </td>
                        <td>
                          <span className="badge bg-secondary">{product.category_name}</span>
                        </td>
                        <td>
                          <div className="fw-bold">{formatCurrency(product.price)}</div>
                          {product.compare_price > product.price && (
                            <small className="text-muted text-decoration-line-through">
                              {formatCurrency(product.compare_price)}
                            </small>
                          )}
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <span className={`badge bg-${stockStatus.class} me-2`}>
                              {product.stock_quantity}
                            </span>
                            <small className="text-muted">Alert: {product.low_stock_alert}</small>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex flex-column gap-1">
                            <span className={`badge ${product.is_active ? 'bg-success' : 'bg-secondary'}`}>
                              <i className={`bi ${product.is_active ? 'bi-check-circle' : 'bi-x-circle'} me-1`}></i>
                              {product.is_active ? 'Active' : 'Inactive'}
                            </span>
                            {product.is_featured && (
                              <span className="badge bg-warning">
                                <i className="bi bi-star me-1"></i>
                                Featured
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="btn-group btn-group-sm">
                            <Link
                              href={`/admin/products/edit/${product.id}`}
                              className="btn btn-outline-primary"
                              title="Edit Product"
                            >
                              <i className="bi bi-pencil"></i>
                            </Link>
                            <button
                              onClick={() => toggleFeaturedStatus(product.id, product.is_featured)}
                              className={`btn ${product.is_featured ? 'btn-warning' : 'btn-outline-warning'}`}
                              title={product.is_featured ? 'Remove from Featured' : 'Add to Featured'}
                            >
                              <i className={`bi ${product.is_featured ? 'bi-star-fill' : 'bi-star'}`}></i>
                            </button>
                            <button
                              onClick={() => toggleProductStatus(product.id, product.is_active)}
                              className={`btn ${product.is_active ? 'btn-success' : 'btn-outline-success'}`}
                              title={product.is_active ? 'Deactivate' : 'Activate'}
                            >
                              <i className={`bi ${product.is_active ? 'bi-toggle-on' : 'bi-toggle-off'}`}></i>
                            </button>
                            <Link
                              href={`/admin/stock?product=${product.id}`}
                              className="btn btn-outline-info"
                              title="Manage Stock"
                            >
                              <i className="bi bi-clipboard-data"></i>
                            </Link>
                            <button
                              onClick={() => {
                                setProductToDelete(product);
                                setShowDeleteModal(true);
                              }}
                              className="btn btn-outline-danger"
                              title="Delete Product"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-5">
                      <div className="text-muted">
                        <i className="bi bi-inbox display-6 d-block mb-3"></i>
                        {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all' || priceRange.min || priceRange.max
                          ? 'No products found matching your filters.' 
                          : 'No products found.'}
                      </div>
                      <Link
                        href="/admin/products/new"
                        className="btn btn-primary mt-3"
                      >
                        <i className="bi bi-plus-circle me-2"></i>
                        Add Your First Product
                      </Link>
                    </td>
                  </tr>
                )
              }
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="d-flex justify-content-between align-items-center mt-4">
              <div className="text-muted">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredProducts.length)} of {filteredProducts.length} products
              </div>
              <ul className="pagination mb-0">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                </li>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  </li>
                ))}
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && productToDelete && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Delete Product
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                ></button>
              </div>
              <div className="modal-body text-center py-4">
                <div className="mb-4">
                  <i className="bi bi-trash display-1 text-danger"></i>
                </div>
                <h6 className="mb-3">
                  Are you sure you want to delete "{productToDelete.title}"?
                </h6>
                <p className="text-muted mb-0">
                  This action cannot be undone. All product data including images will be permanently deleted.
                </p>
                {productToDelete.stock_quantity > 0 && (
                  <div className="alert alert-warning mt-3">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Warning: This product has {productToDelete.stock_quantity} units in stock.
                  </div>
                )}
              </div>
              <div className="modal-footer border-0 justify-content-center">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setProductToDelete(null);
                  }}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2"></i>
                      Delete Product
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}