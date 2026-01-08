'use client';

import { useState, useEffect } from 'react';
import { FaSave, FaUpload, FaPlus, FaTrash, FaEdit, FaImage } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);

  // General Settings State
  const [generalSettings, setGeneralSettings] = useState({
    storeName: 'E-Store',
    storeEmail: 'support@estore.com',
    storePhone: '+91 98765 43210',
    storeAddress: '123 Street, City, State, Country',
    taxPercentage: 18,
    shippingCharge: 50,
    freeShippingLimit: 500,
  });

  // Categories State
  const [categories, setCategories] = useState<any[]>([]);
  const [newCategory, setNewCategory] = useState({
    name: '',
    slug: '',
    image: '',
    description:'',
    parent_id: '',
  });
  const [editingCategory, setEditingCategory] = useState<any>(null);

  // Store Logo State
  const [storeLogo, setStoreLogo] = useState('');
  const [logoPreview, setLogoPreview] = useState('');

  // Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState({
    cod: true,
    stripe: false,
    razorpay: false,
  });

  // Stock Alerts State
  const [stockAlerts, setStockAlerts] = useState({
    enabled: true,
    threshold: 10,
    emailNotifications: true,
  });

  useEffect(() => {
    fetchCategories();
    fetchSettings();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings');
      const data = await response.json();
      
      if (data.general) {
        setGeneralSettings(data.general);
      }
      if (data.paymentMethods) {
        setPaymentMethods(data.paymentMethods);
      }
      if (data.stockAlerts) {
        setStockAlerts(data.stockAlerts);
      }
      if (data.storeLogo) {
        setStoreLogo(data.storeLogo);
        setLogoPreview(data.storeLogo);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  // const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (!file) return;


  //   const reader = new FileReader();
  //   reader.onloadend = () => {
  //     const result = reader.result as string;
  //     setLogoPreview(result);
  //     setStoreLogo(result);
  //   };
  //   reader.readAsDataURL(file);
  // };

  const handleLogoUpload = async(e:React.ChangeEvent<HTMLInputElement>)=>{
    const file = e.target.files?.[0];
    if(!file)return;
    const storeName = file.name; 
    const formData = new FormData();
    formData.append('logo',file);
    formData.append('name',storeName);
    const res = await fetch('/api/uploadLogo',{method:"POST",body:formData});
    const data = await res.json();
    setLogoPreview(data.logoUrl);
    setStoreLogo(data.logoUrl);
    
    console.log('data',data)
  }

  const handleAddCategory = async () => {
    if (!newCategory.name || !newCategory.slug) {
      toast.error('Please fill in category name and slug');
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCategory.name,
          slug: newCategory.slug,
          description: newCategory.image,
          parent_id: newCategory.parent_id || null,
        }),
      });

      if (response.ok) {
        toast.success('Category added successfully');
        setNewCategory({ name: '', slug: '', image: '', parent_id: '' ,description:''});
        fetchCategories();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to add category');
      }
    } catch (error) {
      toast.error('Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCategory = async (category: any) => {
    try {
      setLoading(true);
      
      const response = await fetch(`/api/categories/${category.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category),
      });

      if (response.ok) {
        toast.success('Category updated successfully');
        setEditingCategory(null);
        fetchCategories();
      }
    } catch (error) {
      toast.error('Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;

    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Category deleted successfully');
        fetchCategories();
      }
    } catch (error) {
      toast.error('Failed to delete category');
    }
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          general: generalSettings,
          paymentMethods,
          stockAlerts,
          storeLogo,
        }),
      });

      if (response.ok) {
        toast.success('Settings saved successfully');
      }
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const mainCategories = categories.filter(cat => !cat.parent_id);
  const subCategories = categories.filter(cat => cat.parent_id);

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2">Admin Settings</h1>
        <button
          onClick={handleSaveSettings}
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" />
              Saving...
            </>
          ) : (
            <>
              <FaSave className="me-2" />
              Save All Changes
            </>
          )}
        </button>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'general' ? 'active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            General
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            Categories
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            Appearance
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'payment' ? 'active' : ''}`}
            onClick={() => setActiveTab('payment')}
          >
            Payment Methods
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'stock' ? 'active' : ''}`}
            onClick={() => setActiveTab('stock')}
          >
            Stock Alerts
          </button>
        </li>
      </ul>

      {/* Tab Content */}
      <div className="tab-content">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-4">Store Settings</h5>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Store Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={generalSettings.storeName}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, storeName: e.target.value }))}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Store Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={generalSettings.storeEmail}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, storeEmail: e.target.value }))}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Store Phone</label>
                  <input
                    type="text"
                    className="form-control"
                    value={generalSettings.storePhone}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, storePhone: e.target.value }))}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Tax Percentage (%)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={generalSettings.taxPercentage}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, taxPercentage: Number(e.target.value) }))}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Shipping Charge (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={generalSettings.shippingCharge}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, shippingCharge: Number(e.target.value) }))}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Free Shipping Limit (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={generalSettings.freeShippingLimit}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, freeShippingLimit: Number(e.target.value) }))}
                  />
                </div>
                <div className="col-12 mb-3">
                  <label className="form-label">Store Address</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={generalSettings.storeAddress}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, storeAddress: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Categories Management */}
        {activeTab === 'categories' && (
          <div className="row">
            {/* Add/Edit Category Form */}
            <div className="col-lg-4 mb-4">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-4">
                    {editingCategory ? 'Edit Category' : 'Add New Category'}
                  </h5>
                  
                  <div className="mb-3">
                    <label className="form-label">Category Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingCategory ? editingCategory.name : newCategory.name}
                      onChange={(e) => editingCategory 
                        ? setEditingCategory({ ...editingCategory, name: e.target.value })
                        : setNewCategory({ ...newCategory, name: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Slug *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingCategory ? editingCategory.slug : newCategory.slug}
                      onChange={(e) => editingCategory
                        ? setEditingCategory({ ...editingCategory, slug: e.target.value })
                        : setNewCategory({ ...newCategory, slug: e.target.value })
                      }
                    />
                    <small className="text-muted">URL-friendly version of the name</small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Parent Category</label>
                    <select
                      className="form-select"
                      value={editingCategory ? editingCategory.parent_id : newCategory.parent_id}
                      onChange={(e) => editingCategory
                        ? setEditingCategory({ ...editingCategory, parent_id: e.target.value })
                        : setNewCategory({ ...newCategory, parent_id: e.target.value })
                      }
                    >
                      <option value="">None (Main Category)</option>
                      {mainCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label">Category Image URL</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingCategory ? editingCategory.image : newCategory.image}
                      onChange={(e) => editingCategory
                        ? setEditingCategory({ ...editingCategory, image: e.target.value })
                        : setNewCategory({ ...newCategory, image: e.target.value })
                      }
                      placeholder="https://example.com/image.jpg"
                    />
                    <small className="text-muted">Enter image URL or upload below</small>
                    
                    <div className="mt-2">
                      <input
                        type="file"
                        className="form-control"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const url = reader.result as string;
                              if (editingCategory) {
                                setEditingCategory({ ...editingCategory, image: url });
                              } else {
                                setNewCategory({ ...newCategory, image: url });
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div className="d-grid gap-2">
                    {editingCategory ? (
                      <>
                        <button
                          onClick={() => handleUpdateCategory(editingCategory)}
                          className="btn btn-primary"
                          disabled={loading}
                        >
                          <FaSave className="me-2" />
                          Update Category
                        </button>
                        <button
                          onClick={() => setEditingCategory(null)}
                          className="btn btn-outline-secondary"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={handleAddCategory}
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        <FaPlus className="me-2" />
                        Add Category
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Categories List */}
            <div className="col-lg-8">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-4">Categories List</h5>
                  
                  {/* Main Categories */}
                  <div className="mb-4">
                    <h6>Main Categories</h6>
                    <div className="list-group">
                      {mainCategories.map(category => (
                        <div key={category.id} className="list-group-item d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center">
                            {category.image && (
                              <img
                                src={category.image}
                                alt={category.name}
                                className="rounded me-3"
                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                              />
                            )}
                            <div>
                              <strong>{category.name}</strong>
                              <div className="text-muted small">/{category.slug}</div>
                            </div>
                          </div>
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => setEditingCategory(category)}
                              className="btn btn-outline-primary"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(category.id)}
                              className="btn btn-outline-danger"
                              disabled={subCategories.some(sub => sub.parent_id === category.id)}
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sub-categories */}
                  {subCategories.length > 0 && (
                    <div>
                      <h6>Sub-categories</h6>
                      <div className="list-group">
                        {subCategories.map(category => {
                          const parent = categories.find(c => c.id === category.parent_id);
                          return (
                            <div key={category.id} className="list-group-item d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center">
                                {category.image && (
                                  <img
                                    src={category.image}
                                    alt={category.name}
                                    className="rounded me-3"
                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                  />
                                )}
                                <div>
                                  <strong>{category.name}</strong>
                                  <div className="text-muted small">
                                    /{category.slug} • Parent: {parent?.name}
                                  </div>
                                </div>
                              </div>
                              <div className="btn-group btn-group-sm">
                                <button
                                  onClick={() => setEditingCategory(category)}
                                  className="btn btn-outline-primary"
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  onClick={() => handleDeleteCategory(category.id)}
                                  className="btn btn-outline-danger"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Appearance Settings */}
        {activeTab === 'appearance' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-4">Store Appearance</h5>
              
              <div className="row">
                <div className="col-md-6 mb-4">
                  <label className="form-label">Store Logo</label>
                  <div className="mb-3">
                    {logoPreview ? (
                      <div className="border rounded p-3 text-center">
                        <img
                          src={logoPreview}
                          alt="Store Logo"
                          className="img-fluid mb-3"
                          style={{ maxHeight: '100px' }}
                        />
                        <button
                          onClick={() => {
                            setLogoPreview('');
                            setStoreLogo('');
                          }}
                          className="btn btn-sm btn-outline-danger"
                        >
                          Remove Logo
                        </button>
                      </div>
                    ) : (
                      <div className="border rounded p-5 text-center bg-light">
                        <FaImage className="display-4 text-muted mb-3" />
                        <p className="text-muted">No logo uploaded</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="input-group">
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*"
                      onChange={handleLogoUpload}
                    />
                    <button className="btn btn-outline-primary" type="button">
                      <FaUpload className="me-2" />
                      Upload
                    </button>
                  </div>
                  <small className="text-muted">
                    Recommended: 300x100px PNG or JPG with transparent background
                  </small>
                </div>

                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">Theme Color</label>
                    <div className="d-flex gap-2">
                      {['#0d6efd', '#198754', '#dc3545', '#ffc107', '#6f42c1'].map(color => (
                        <button
                          key={color}
                          className="btn rounded-circle"
                          style={{ 
                            width: '40px', 
                            height: '40px', 
                            backgroundColor: color,
                            border: color === '#0d6efd' ? '3px solid #333' : '1px solid #ddd'
                          }}
                          onClick={() => toast.success(`Color ${color} selected`)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Layout</label>
                    <select className="form-select">
                      <option>Default Layout</option>
                      <option>Wide Layout</option>
                      <option>Boxed Layout</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Homepage Layout</label>
                    <select className="form-select">
                      <option>Grid Layout</option>
                      <option>List Layout</option>
                      <option>Mixed Layout</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Methods */}
        {activeTab === 'payment' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-4">Payment Methods</h5>
              
              <div className="list-group mb-3">
                <label className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <input
                      type="checkbox"
                      className="form-check-input me-3"
                      checked={paymentMethods.cod}
                      onChange={(e) => setPaymentMethods(prev => ({ ...prev, cod: e.target.checked }))}
                    />
                    <strong>Cash on Delivery (COD)</strong>
                    <div className="text-muted">Allow customers to pay when they receive the order</div>
                  </div>
                  <span className="badge bg-success">Active</span>
                </label>

                <label className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <input
                      type="checkbox"
                      className="form-check-input me-3"
                      checked={paymentMethods.stripe}
                      onChange={(e) => setPaymentMethods(prev => ({ ...prev, stripe: e.target.checked }))}
                    />
                    <strong>Stripe</strong>
                    <div className="text-muted">Credit/Debit card payments</div>
                    {paymentMethods.stripe && (
                      <div className="mt-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Stripe Publishable Key"
                        />
                        <input
                          type="password"
                          className="form-control form-control-sm mt-2"
                          placeholder="Stripe Secret Key"
                        />
                      </div>
                    )}
                  </div>
                  <span className={`badge ${paymentMethods.stripe ? 'bg-success' : 'bg-secondary'}`}>
                    {paymentMethods.stripe ? 'Active' : 'Inactive'}
                  </span>
                </label>

                <label className="list-group-item d-flex justify-content-between align-items-center">
                  <div>
                    <input
                      type="checkbox"
                      className="form-check-input me-3"
                      checked={paymentMethods.razorpay}
                      onChange={(e) => setPaymentMethods(prev => ({ ...prev, razorpay: e.target.checked }))}
                    />
                    <strong>Razorpay</strong>
                    <div className="text-muted">UPI, Cards, Net Banking</div>
                    {paymentMethods.razorpay && (
                      <div className="mt-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Razorpay Key ID"
                        />
                        <input
                          type="password"
                          className="form-control form-control-sm mt-2"
                          placeholder="Razorpay Key Secret"
                        />
                      </div>
                    )}
                  </div>
                  <span className={`badge ${paymentMethods.razorpay ? 'bg-success' : 'bg-secondary'}`}>
                    {paymentMethods.razorpay ? 'Active' : 'Inactive'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Stock Alerts */}
        {activeTab === 'stock' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-4">Stock Management & Alerts</h5>
              
              <div className="row">
                <div className="col-md-6 mb-3">
                  <div className="form-check form-switch mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={stockAlerts.enabled}
                      onChange={(e) => setStockAlerts(prev => ({ ...prev, enabled: e.target.checked }))}
                    />
                    <label className="form-check-label fw-bold">
                      Enable Stock Alerts
                    </label>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Low Stock Threshold</label>
                    <input
                      type="number"
                      className="form-control"
                      value={stockAlerts.threshold}
                      onChange={(e) => setStockAlerts(prev => ({ ...prev, threshold: Number(e.target.value) }))}
                    />
                    <small className="text-muted">
                      Send alerts when stock falls below this number
                    </small>
                  </div>

                  <div className="form-check form-switch mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={stockAlerts.emailNotifications}
                      onChange={(e) => setStockAlerts(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                    />
                    <label className="form-check-label">
                      Email Notifications
                    </label>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="card border">
                    <div className="card-body">
                      <h6>Current Low Stock Items</h6>
                      <div className="list-group list-group-flush">
                        <div className="list-group-item d-flex justify-content-between">
                          <span>Wireless Headphones</span>
                          <span className="badge bg-warning">8 left</span>
                        </div>
                        <div className="list-group-item d-flex justify-content-between">
                          <span>Smart Watch</span>
                          <span className="badge bg-warning">5 left</span>
                        </div>
                        <div className="list-group-item d-flex justify-content-between">
                          <span>Bluetooth Speaker</span>
                          <span className="badge bg-danger">2 left</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h6>Stock Update Rules</h6>
                <div className="alert alert-info">
                  <ul className="mb-0">
                    <li>Stock is automatically reduced when orders are placed</li>
                    <li>Stock is restored when orders are cancelled/returned</li>
                    <li>Products with zero stock are automatically marked "Out of Stock"</li>
                    <li>Low stock alerts are shown on the dashboard</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}