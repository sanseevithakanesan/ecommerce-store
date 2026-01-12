'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaImage, FaStar, FaEye } from 'react-icons/fa';

interface Category {
  id: number;
  name: string;
}

interface ProductFormData {
  title: string;
  description: string;
  price: string;
  discount_price: string;
  stock: string;
  category_id: string;
  image_url: string;
  sku: string;
  is_featured: boolean;
  is_active: boolean;
}

export default function CreateProductPage() {
  const [uploading,setUploading] = useState(false);
  const [mainImage, setMainImage] = useState<string>('');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  
  const [formData, setFormData] = useState<ProductFormData>({
    title: '',
    description: '',
    price: '',
    discount_price: '',
    stock: '',
    category_id: '',
    image_url: '',
    sku: '',
    is_featured: false,
    is_active: true,
  });

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    }
  };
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
      setFormData(prev=>({...prev,image_url:data.logoUrl}))
    
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset file input
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.title || !formData.price || !formData.stock || !formData.category_id) {
        toast.error('Please fill in all required fields');
        setLoading(false);
        return;
      }

      // Prepare data for API
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock: parseInt(formData.stock),
        category_id: parseInt(formData.category_id),
      };

      console.log('createProductData',productData)
      const response = await fetch('/api/admin/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      // const result = await response.json();

      if (response.ok) {
        toast.success('Product created successfully!');
        router.push('/admin/products');
        // router.refresh();
      } else {
        // toast.error(result.error || 'Failed to create product');
      }
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/admin/products');
  };

  return (
    <div className="container-fluid py-4">
      {/* Header with Back Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <button 
            onClick={handleCancel}
            className="btn btn-outline-secondary btn-sm mb-2"
          >
            <FaArrowLeft className="me-2" />
            Back to Products
          </button>
          <h1 className="h2 mb-0">Add New Product</h1>
          <p className="text-muted mb-0">Fill in the details below to add a new product to your store</p>
        </div>
        <div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Creating...
              </>
            ) : (
              'Create Product'
            )}
          </button>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-8">
          {/* Main Form Card */}
          <div className="card mb-4">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">Product Information</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                {/* Basic Information */}
                <div className="mb-4">
                  <h6 className="mb-3">Basic Information</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="title" className="form-label">
                        Product Title <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Enter product title"
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="sku" className="form-label">
                        SKU (Stock Keeping Unit)
                      </label>
                      <input
                        type="text"
                        id="sku"
                        name="sku"
                        value={formData.sku}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="e.g., PROD-001"
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="category_id" className="form-label">
                        Category <span className="text-danger">*</span>
                      </label>
                      <select
                        id="category_id"
                        name="category_id"
                        value={formData.category_id}
                        onChange={handleChange}
                        className="form-select"
                        required
                      >
                        <option value="">Select a category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="stock" className="form-label">
                        Stock Quantity <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        id="stock"
                        name="stock"
                        value={formData.stock}
                        onChange={handleChange}
                        min="0"
                        className="form-control"
                        placeholder="0"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing */}
                <div className="mb-4">
                  <h6 className="mb-3">Pricing</h6>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="price" className="form-label">
                        Cost Price ($) <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">$</span>
                        <input
                          type="number"
                          id="price"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          className="form-control"
                          placeholder="0.00"
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="discount_price" className="form-label">
                        Discount Price ($)
                      </label>
                      <div className="input-group">
                        <span className="input-group-text">$</span>
                        <input
                          type="number"
                          id="discount_price"
                          name="discount_price"
                          value={formData.discount_price}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          className="form-control"
                          placeholder="0.00 (optional)"
                        />
                      </div>
                      <small className="form-text text-muted">Leave empty if no discount</small>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-4">
                  <h6 className="mb-3">Description</h6>
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label">
                      Product Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={5}
                      className="form-control"
                      placeholder="Describe your product..."
                    />
                  </div>
                </div>

                {/* Media */}
                <div className="mb-4">
                  <h6 className="mb-3">
                    <FaImage className="me-2" />
                    Media
                  </h6>
                  <div className="mb-3">
                    <label className="form-label">Upload Image</label>
                    <div className="card-body">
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
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-lg-4">
          {/* Status Card */}
          <div className="card mb-4">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">Status & Features</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_active"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="is_active">
                    <FaEye className="me-2" />
                    Product is active
                  </label>
                </div>
                <small className="form-text text-muted">
                  Active products are visible to customers
                </small>
              </div>

              <div className="mb-3">
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="is_featured"
                    name="is_featured"
                    checked={formData.is_featured}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="is_featured">
                    <FaStar className="me-2" />
                    Featured product
                  </label>
                </div>
                <small className="form-text text-muted">
                  Featured products appear on homepage
                </small>
              </div>
            </div>
          </div>

          {/* Quick Tips Card */}
          <div className="card">
            <div className="card-header bg-white">
              <h5 className="card-title mb-0">Quick Tips</h5>
            </div>
            <div className="card-body">
              <ul className="list-unstyled mb-0">
                <li className="mb-2">
                  <small className="d-flex align-items-center">
                    <span className="badge bg-info me-2">i</span>
                    Use clear, descriptive titles
                  </small>
                </li>
                <li className="mb-2">
                  <small className="d-flex align-items-center">
                    <span className="badge bg-info me-2">i</span>
                    SKU helps in inventory management
                  </small>
                </li>
                <li className="mb-2">
                  <small className="d-flex align-items-center">
                    <span className="badge bg-info me-2">i</span>
                    Featured products appear on homepage
                  </small>
                </li>
                <li className="mb-2">
                  <small className="d-flex align-items-center">
                    <span className="badge bg-info me-2">i</span>
                    Inactive products won't be visible
                  </small>
                </li>
                <li>
                  <small className="d-flex align-items-center">
                    <span className="badge bg-info me-2">i</span>
                    Use high-quality images
                  </small>
                </li>
              </ul>
            </div>
          </div>

          {/* Form Actions (Mobile/Sticky) */}
          <div className="d-lg-none mt-4">
            <div className="card">
              <div className="card-body">
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Creating Product...
                      </>
                    ) : (
                      'Create Product'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="btn btn-outline-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions (Desktop - Fixed Bottom) */}
      <div className="d-none d-lg-block fixed-bottom bg-white border-top p-3">
        <div className="container-fluid">
          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="btn btn-outline-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating Product...
                </>
              ) : (
                'Create Product'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}