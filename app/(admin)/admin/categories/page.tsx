'use client';

import { useState, useEffect } from 'react';

// Type definition
interface Category {
  id: number;
  name: string;
  description: string;
  slug: string;
  parent_id: number | null;
  product_count: number;
  created_at: string;
  updatedAt: string;
}

interface CategoryFormData {
  id:number,
  name: string;
  description: string;
  slug: string;
  parentId: number | null;
}

export default function CategoriesPage() {
  // // Mock data - you'll replace this with real database data later
  // const mockCategories: Category[] = [
  //   {
  //     id: 1,
  //     name: 'Electronics',
  //     description: 'Electronic devices and accessories',
  //     slug: 'electronics',
  //     parentId: null,
  //     productCount: 24,
  //     createdAt: '2024-01-15T10:30:00Z',
  //     updatedAt: '2024-01-15T10:30:00Z',
  //   },
  //   {
  //     id: 2,
  //     name: 'Clothing',
  //     description: 'Apparel and fashion items',
  //     slug: 'clothing',
  //     parentId: null,
  //     productCount: 15,
  //     createdAt: '2024-01-16T14:20:00Z',
  //     updatedAt: '2024-01-16T14:20:00Z',
  //   },
  //   {
  //     id: 3,
  //     name: 'Laptops',
  //     description: 'Portable computers',
  //     slug: 'laptops',
  //     parentId: 1,
  //     productCount: 12,
  //     createdAt: '2024-01-17T09:15:00Z',
  //     updatedAt: '2024-01-17T09:15:00Z',
  //   },
  //   {
  //     id: 4,
  //     name: 'Mobile Phones',
  //     description: 'Smartphones and accessories',
  //     slug: 'mobile-phones',
  //     parentId: 1,
  //     productCount: 18,
  //     createdAt: '2024-01-18T11:45:00Z',
  //     updatedAt: '2024-01-18T11:45:00Z',
  //   },
  //   {
  //     id: 5,
  //     name: 'Books',
  //     description: 'Books, magazines, and publications',
  //     slug: 'books',
  //     parentId: null,
  //     productCount: 8,
  //     createdAt: '2024-01-19T13:20:00Z',
  //     updatedAt: '2024-01-19T13:20:00Z',
  //   },
  // ];

  // States
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<CategoryFormData>({
    id:1,
    name: '',
    description: '',
    slug: '',
    parentId: null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async()=>{
    try{
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch products');

      const data = await response.json();
      console.log('fetchdata',data)
      setCategories(data);
    }catch{

    }
  }
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      fetchCategories();
      
      setLoading(false);
    }, 500);
  }, []);

  // Filter categories based on search
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCategories = filteredCategories.slice(startIndex, endIndex);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
   
    if (name === 'name') {
      // Auto-generate slug from name
      const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setFormData({
        ...formData,
        [name]: value,
        slug: editingCategory ? formData.slug : slug
      });
    } else {
      setFormData({
        ...formData,
        [name]: name === 'parentId' ? (value ? parseInt(value) : null) : value
      });
    }
    
   
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Category name is required';
    }
    
    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required';
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(formData.slug)) {
      newErrors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit (mock database operations)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      if (editingCategory) {
            console.log('fomratdata',formData)
        try{
           const response =  await  fetch(`/api/categories`,{
              method:'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(formData)
           });
           if(response.ok){
            alert('category upddate successfully!')
            fetchCategories();
           }
          

        }catch(error){

        }
      } else {
        try{
          const response = await fetch(`/api/categories`,{
            method:'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
          })

           if(response.ok){
            alert('category created successfully!')
            fetchCategories();
           }
        }catch{

        }
        
      }
      
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  // Edit category
  const handleEdit = (category: Category) => {

    setEditingCategory(category);
    setFormData({
      id:category.id,
      name: category.name,
      description: category.description,
      slug: category.slug,
      parentId: category.parent_id,
    });
    setShowModal(true);
  };

  // Delete category
  const handleDelete = async () => {
    if (!categoryToDelete) return;
    
    setSubmitting(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    try {
      const response =  await  fetch(`/api/categories`,{
          method:'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(categoryToDelete)
        });
        fetchCategories();
        
        if(response.ok){
          const currentTotal = currentCategories.length-1;
          const  totalPages = Math.ceil(currentTotal/itemsPerPage)
          if (currentPage > totalPages) {
            setCurrentPage(totalPages === 0 ? 1 : totalPages);
          }
        
        }
        setShowDeleteModal(false);
        setCategoryToDelete(null);
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Failed to delete category');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      id:1,
      name: '',
      description: '',
      slug: '',
      parentId: null,
    });
    setEditingCategory(null);
    setErrors({});
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Get parent category name
  const getParentName = (parentId: number | null) => {
    if (!parentId) return 'None';
    const parent = categories.find(c => c.id === parentId);
    return parent ? parent.name : 'Unknown';
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <div>
          <h1 className="h2 mb-1">Categories</h1>
          <p className="text-muted mb-0">Manage your product categories</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn btn-primary mt-3 mt-md-0"
        >
          <i className="bi bi-plus-circle me-2"></i>
          Add New Category
        </button>
      </div>

      {/* Search and Stats Card */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center mb-3">
            <div className="col-md-6 mb-3 mb-md-0">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6 text-md-end">
              <span className="text-muted">
                Showing {currentCategories.length} of {filteredCategories.length} categories
              </span>
            </div>
          </div>

          {/* Categories Table */}
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Parent Category</th>
                  <th scope="col">Products</th>
                  <th scope="col">Created</th>
                  <th scope="col" className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentCategories.length > 0 ? (
                  currentCategories.map((category) => (
                    <tr key={category.id}>
                      <td className="fw-semibold">#{category.id}</td>
                      <td>
                        <div>
                          <div className="fw-medium">{category.name}</div>
                          <small className="text-muted">{category.description}</small>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-secondary">
                          {getParentName(category.parent_id)}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-primary">
                          {category.product_count} products
                        </span>
                      </td>
                      <td className="text-muted">
                        {formatDate(category.created_at)}
                      </td>
                      <td className="text-center">
                        <div className="btn-group btn-group-sm">
                          <button
                            onClick={() => handleEdit(category)}
                            className="btn btn-outline-primary"
                            title="Edit"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            onClick={() => {
                              setCategoryToDelete(category);
                              setShowDeleteModal(true);
                            }}
                            className="btn btn-outline-danger"
                            title="Delete"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-5">
                      <div className="text-muted">
                        <i className="bi bi-inbox display-6 d-block mb-3"></i>
                        {searchTerm ? 'No categories found matching your search.' : 'No categories found.'}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="d-flex justify-content-between align-items-center mt-4">
              <div className="text-muted">
                Page {currentPage} of {totalPages}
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingCategory ? 'Edit Category' : 'Add New Category'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">
                      Category Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Electronics"
                      disabled={submitting}
                    />
                    {errors.name && (
                      <div className="invalid-feedback">{errors.name}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows={3}
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe this category..."
                      disabled={submitting}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Slug <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="slug"
                      className={`form-control ${errors.slug ? 'is-invalid' : ''}`}
                      value={formData.slug}
                      onChange={handleInputChange}
                      placeholder="e.g., electronics"
                      disabled={submitting}
                    />
                    {errors.slug && (
                      <div className="invalid-feedback">{errors.slug}</div>
                    )}
                    <div className="form-text">
                      URL-friendly version of the name (lowercase, numbers, hyphens only)
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Parent Category</label>
                    <select
                      name="parentId"
                      className="form-select"
                      value={formData.parentId || ''}
                      onChange={handleInputChange}
                      disabled={submitting}
                    >
                      <option value="">No parent category</option>
                      {categories
                        .filter(c => !editingCategory || c.id !== editingCategory.id)
                        .map(category => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        {editingCategory ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        {editingCategory ? 'Update Category' : 'Create Category'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && categoryToDelete && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Delete Category
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={submitting}
                ></button>
              </div>
              <div className="modal-body text-center py-4">
                <div className="mb-4">
                  <i className="bi bi-trash display-1 text-danger"></i>
                </div>
                <h6 className="mb-3">
                  Are you sure you want to delete "{categoryToDelete.name}"?
                </h6>
                <p className="text-muted mb-0">
                  This action cannot be undone.
                </p>
                {categoryToDelete.product_count > 0 && (
                  <div className="alert alert-warning mt-3">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Warning: This category contains {categoryToDelete.product_count} products!
                  </div>
                )}
              </div>
              <div className="modal-footer border-0 justify-content-center">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setCategoryToDelete(null);
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2"></i>
                      Delete Category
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