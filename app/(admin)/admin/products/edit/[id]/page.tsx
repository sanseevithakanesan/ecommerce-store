'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import 'bootstrap/dist/css/bootstrap.min.css';


interface Product {
  id: number;
  sku: string;
  title: string;
  description: string;
  price: number;
  compare_at_price: number;
  cost_price: number;
  stock_quantity: number;
  low_stock_alert: number;
  category_id: number;
  brand: string;
  weight: number;
  dimension: string;
  is_featured: boolean;
  is_active: boolean;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  image_url: string;
  images: string[];
  created_at?: string;
  updated_at?: string;
}

interface Category {
  id: number;
  name: string;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  // States
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Product>>({
    sku: '',
    title: '',
    description: '',
    price: 0,
    compare_at_price: 0,
    cost_price: 0,
    stock_quantity: 0,
    low_stock_alert: 5,
    category_id: 0,
    brand: '',
    weight: 0,
    dimension: '',
    is_featured: false,
    is_active: true,
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    image_url: '',
    images: []
  });

  // Image upload
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [mainImage, setMainImage] = useState<string>('');

  // Fetch product and categories
  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/test/${productId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch product');
      }
      const data = await response.json();
       console.log("Fetched product:", data);
      setProduct(data);
      setFormData(data);
    //  setImages(data.images || []);
      setMainImage(data.images || '');
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? parseFloat(value) || 0 : 
              value
    }));
  };

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    
    try {
      const storeName = file.name; 
      const formData = new FormData();
      formData.append('logo',file);
      formData.append('name',storeName);

      const res = await fetch('/api/uploadLogo',{method:"POST",body:formData});
      const data = await res.json();
      setMainImage(data.logoUrl)
      setFormData(prev=>({...prev,images:data.logoUrl}))
    
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset file input
    }
  };

  // Set main image
  const setAsMainImage = (imageUrl: string) => {
    setMainImage(imageUrl);
    setFormData(prev => ({ ...prev, image_url: imageUrl }));
  };

  // Remove image
  const removeImage = (imageUrl: string) => {
    const updatedImages = images.filter(img => img !== imageUrl);
    setImages(updatedImages);
    setFormData(prev => ({ ...prev, images: updatedImages }));
    
    // If removing main image, set first remaining image as main
    if (mainImage === imageUrl && updatedImages.length > 0) {
      setMainImage(updatedImages[0]);
      setFormData(prev => ({ ...prev, image_url: updatedImages[0] }));
    } else if (updatedImages.length === 0) {
      setMainImage('');
      setFormData(prev => ({ ...prev, image_url: '' }));
    }
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('updateInputs',formData)
    const price = formData.price ?? 0;
    if (!formData.sku || !formData.title || price <= 0) {
      alert('Please fill in all required fields (SKU, Name, Price)');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/admin/test/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Product updated successfully!');
        // Refresh product data
        fetchProduct();
        
        // Redirect after 2 seconds
        setTimeout(() => {
          router.push('/admin/products');
        }, 2000);
      } else {
        setError(data.error || 'Failed to update product');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  // Calculate profit margin with safe access
  const calculateMargin = () => {
    const price = formData.price ?? 0;
    const costPrice = formData.cost_price ?? 0;
    
    if (!price || !costPrice || costPrice === 0) return 0;
    return ((price - costPrice) / costPrice) * 100;
  };

  // Calculate discount percentage with safe access
  const calculateDiscount = () => {
    const price = formData.price ?? 0;
    const comparePrice = formData.compare_at_price ?? 0;
    
    if (!price || !comparePrice || comparePrice <= price) return 0;
    return ((comparePrice - price) / comparePrice) * 100;
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading product...</p>
        </div>
      </div>
    );
  }

  // if (error && !product) {
  //   return (
  //     <div className="container py-5">
  //       <div className="alert alert-danger" role="alert">
  //         <h4 className="alert-heading">Error</h4>
  //         <p>{error}</p>
  //         <hr />
  //         <Link href="/admin/products" className="btn btn-outline-danger">
  //           Back to Products
  //         </Link>
  //       </div>
  //     </div>
  //   );
  // }

  // Get values safely with fallbacks
  const currentPrice = formData.price ?? 0;
  const comparePrice = formData.compare_at_price ?? 0;
  const costPrice = formData.cost_price ?? 0;
  const stockQuantity = formData.stock_quantity ?? 0;
  const lowStockAlert = formData.low_stock_alert ?? 5;

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h2 mb-1">Edit Product</h1>
          <p className="text-muted mb-0">Product ID: #{productId}</p>
        </div>
        <div>
          <Link href="/admin/products" className="btn btn-outline-secondary me-2">
            <i className="bi bi-arrow-left me-2"></i>
            Back to Products
          </Link>
          <button
            type="submit"
            form="product-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Saving...
              </>
            ) : (
              <>
                <i className="bi bi-save me-2"></i>
                Update Product
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="bi bi-check-circle me-2"></i>
          {success}
          <button type="button" className="btn-close" onClick={() => setSuccess(null)}></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)}></button>
        </div>
      )}

      {/* Product Form */}
      <form id="product-form" onSubmit={handleSubmit}>
        <div className="row">
          {/* Left Column - Product Details */}
          <div className="col-lg-8">
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Product Information</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      SKU <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="sku"
                      className="form-control"
                      value={formData.sku || ''}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Product Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      className="form-control"
                      value={formData.title || ''}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  
                  <div className="col-12 mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows={5}
                      value={formData.description || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="col-md-4 mb-3">
                    <label className="form-label">
                      Selling Price (₹) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      name="price"
                      className="form-control"
                      value={currentPrice}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Compare at Price (₹)</label>
                    <input
                      type="number"
                      name="compare_at_price"
                      className="form-control"
                      value={comparePrice}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                    />
                    {comparePrice > currentPrice && (
                      <small className="text-success">
                        Discount: {calculateDiscount().toFixed(0)}% off
                      </small>
                    )}
                  </div>
                  
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Cost Price (₹)</label>
                    <input
                      type="number"
                      name="cost_price"
                      className="form-control"
                      value={costPrice}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                    />
                    {costPrice > 0 && (
                      <small className="text-info">
                        Margin: {calculateMargin().toFixed(0)}%
                      </small>
                    )}
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Category</label>
                    <select
                      name="category_id"
                      className="form-select"
                      value={formData.category_id || 0}
                      onChange={handleInputChange}
                    >
                      <option value="0">Select Category</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Brand</label>
                    <input
                      type="text"
                      name="brand"
                      className="form-control"
                      value={formData.brand || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Inventory Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Inventory</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Current Stock</label>
                    <input
                      type="number"
                      name="stock_quantity"
                      className="form-control"
                      value={stockQuantity}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Low Stock Alert</label>
                    <input
                      type="number"
                      name="low_stock_alert"
                      className="form-control"
                      value={lowStockAlert}
                      onChange={handleInputChange}
                      min="0"
                    />
                    <small className="text-muted">Send alert when stock falls below this level</small>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Shipping</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Weight (kg)</label>
                    <input
                      type="number"
                      name="weight"
                      className="form-control"
                      value={formData.weight || 0}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Dimensions (L×W×H cm)</label>
                    <input
                      type="text"
                      name="dimensions"
                      className="form-control"
                      value={formData.dimension || ''}
                      onChange={handleInputChange}
                      placeholder="e.g., 30×20×10"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SEO Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">SEO Settings</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label">Meta Title</label>
                    <input
                      type="text"
                      name="meta_title"
                      className="form-control"
                      value={formData.meta_title || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Meta Description</label>
                    <textarea
                      name="meta_description"
                      className="form-control"
                      rows={3}
                      value={formData.meta_description || ''}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="mb-3">
                    <label className="form-label">Meta Keywords</label>
                    <input
                      type="text"
                      name="meta_keywords"
                      className="form-control"
                      value={formData.meta_keywords || ''}
                      onChange={handleInputChange}
                      placeholder="comma separated keywords"
                    />
                  </div>
                </div>
              </div>
            </div>

          {/* Right Column - Images & Settings */}
          <div className="col-lg-4">
            {/* Images Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Product Images</h5>
              </div>
              <div className="card-body">
                {/* Main Image */}
                <div className="mb-4 text-center">
                  <label className="form-label">Main Product Image</label>
                  <div className="border rounded p-3 mb-3">
                    {mainImage ? (
                      <img
                        src={mainImage}
                        alt="Main product"
                        className="img-fluid rounded"
                        style={{ maxHeight: '200px', objectFit: 'contain' }}
                      />
                    ) : (
                      <div className="text-muted py-5">
                        <i className="bi bi-image display-6 d-block mb-2"></i>
                        No main image set
                      </div>
                    )}
                  </div>
                </div>

                {/* Image Upload */}
                <div className="mb-4">
                  <label className="form-label">Upload Image</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                  />
                  {uploading && (
                    <div className="text-center mt-2">
                      <div className="spinner-border spinner-border-sm" role="status">
                        <span className="visually-hidden">Uploading...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Gallery Images */}
                <div className="mb-3">
                  <label className="form-label">Gallery Images</label>
                  <div className="row g-2">
                    {images.map((image, index) => (
                      <div key={index} className="col-6">
                        <div className="position-relative">
                          <img
                            src={image}
                            alt={`Product ${index + 1}`}
                            className="img-fluid rounded border"
                            style={{ height: '80px', width: '100%', objectFit: 'cover' }}
                          />
                          <div className="position-absolute top-0 end-0 p-1">
                            <div className="btn-group btn-group-sm">
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => setAsMainImage(image)}
                                title="Set as main"
                              >
                                <i className="bi bi-star-fill"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => removeImage(image)}
                                title="Remove"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </div>
                          {mainImage === image && (
                            <span className="badge bg-success position-absolute top-0 start-0 m-1">
                              Main
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  {images.length === 0 && (
                    <div className="text-center text-muted py-4">
                      <i className="bi bi-images display-6 d-block mb-2"></i>
                      No gallery images
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Settings Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Product Settings</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={formData.is_active || false}
                      onChange={handleInputChange}
                    />
                    <label className="form-check-label" htmlFor="is_active">
                      Product is Active
                    </label>
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="is_featured"
                      id="is_featured"
                      checked={formData.is_featured || false}
                      onChange={handleInputChange}
                    />
                    <label className="form-check-label" htmlFor="is_featured">
                      Featured Product
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Status Card */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Product Status</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-6 mb-2">
                    <small className="text-muted d-block">Created</small>
                    <strong>
                      {product?.created_at ? new Date(product.created_at).toLocaleDateString() : 'N/A'}
                    </strong>
                  </div>
                  <div className="col-6 mb-2">
                    <small className="text-muted d-block">Last Updated</small>
                    <strong>
                      {product?.updated_at ? new Date(product.updated_at).toLocaleDateString() : 'N/A'}
                    </strong>
                  </div>
                  <div className="col-6 mb-2">
                    <small className="text-muted d-block">Stock Status</small>
                    <span className={`badge bg-${stockQuantity === 0 ? 'danger' : stockQuantity <= lowStockAlert ? 'warning' : 'success'}`}>
                      {stockQuantity === 0 ? 'Out of Stock' : stockQuantity <= lowStockAlert ? 'Low Stock' : 'In Stock'}
                    </span>
                  </div>
                  <div className="col-6 mb-2">
                    <small className="text-muted d-block">Product Status</small>
                    <span className={`badge bg-${formData.is_active ? 'success' : 'secondary'}`}>
                      {formData.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="card-footer">
                <Link
                  href={`/admin/stock?product=${productId}`}
                  className="btn btn-outline-primary w-100"
                >
                  <i className="bi bi-clipboard-data me-2"></i>
                  Manage Stock
                </Link>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}