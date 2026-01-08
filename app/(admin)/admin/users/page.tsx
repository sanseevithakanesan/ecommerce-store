'use client';

import { useState, useEffect } from 'react';

// Database User Type
interface User {
  id: number;
  name: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  zip_code: string;
  role: 'admin' | 'customer' | 'manager';
  status: 'active' | 'inactive' | 'suspended';
  email_verified: boolean;
  last_login: string | null;
  created_at: string;
  updated_at: string;
  order_count?: number;
  total_spent?: number;
}

// Form Data Type
interface UserFormData {
  id: number,
  name: string;
  email: string;
  password: string;
  // first_name: string;
  // last_name: string;
  phone: string;
  address: string;
  // city: string;
  // country: string;
  // zip_code: string;
  role: 'admin' | 'customer' | 'manager';
  status: 'active' | 'inactive' | 'suspended';
}

export default function UsersPage() {
  // States
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<UserFormData>({
    id:1,
    name: '',
    email: '',
    password: '',
    // first_name: '',
    // last_name: '',
    phone: '',
    address: '',
    // city: '',
    // country: '',
    // zip_code: '',
    role: 'customer',
    status: 'active'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Fetch users from database
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/admin/users');
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      
      const data = await response.json();
      console.log('userdata',data)
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users. Please try again.');
      
      // Fallback to mock data if API fails
      //setUsers(getMockUsers());
    } finally {
      setLoading(false);
    }
  };

  // Fetch user stats
  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/admin/users/stats');
      if (response.ok) {
        const stats = await response.json();
        // You can display stats in a dashboard section
        console.log('User stats:', stats);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
    //fetchUserStats();
  }, []);

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      // user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      // user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm);
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  // Calculate stats
  const stats = {
    totalUsers: users.length,
    activeUsers: users.filter(user => user.status === 'active').length,
    admins: users.filter(user => user.role === 'admin').length,
    customers: users.filter(user => user.role === 'customer').length,
    newUsersToday: users.filter(user => {
      const userDate = new Date(user.created_at).toDateString();
      const today = new Date().toDateString();
      return userDate === today;
    }).length,
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      //newErrors.username = 'Username is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    if (!editingUser && !formData.password) {
      newErrors.password = 'Password is required for new users';
    }
    
    // if (!formData.first_name.trim()) {
    //   newErrors.first_name = 'First name is required';
    // }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit (Create/Update user)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    try {
      const url = editingUser 
        ? `/api/admin/users`
        : '/api/admin/users';
      
      const method = editingUser ? 'PUT' : 'POST';
      
      // Don't send password if it's empty (for updates)
      const dataToSend = editingUser && !formData.password 
        ? { ...formData, password: undefined }
        : formData;
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });
      
      if (response.ok) {
        await fetchUsers();
        resetForm();
        setShowModal(false);
        alert(editingUser ? 'User updated successfully!' : 'User created successfully!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Something went wrong');
      }
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Failed to save user');
    } finally {
      setSubmitting(false);
    }
  };

  // Edit user
  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      id:user.id,
      name: user.name,
      email: user.email,
      password: '', // Don't pre-fill password
      // first_name: user.first_name || '',
      // last_name: user.last_name || '',
      phone: user.phone || '',
      address: user.address || '',
      // city: user.city || '',
      // country: user.country || '',
      // zip_code: user.zip_code || '',
      role: user.role,
      status: user.status
    });
    setShowModal(true);
  };

  // Delete user
  const handleDelete = async () => {
    if (!userToDelete) return;
    
    setSubmitting(true);
    
    try {
      const response = await fetch(`/api/admin/users?id=${userToDelete.id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        await fetchUsers();
        setShowDeleteModal(false);
        setUserToDelete(null);
        alert('User deleted successfully!');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      id: 1,
      name: '',
      email: '',
      password: '',
      // first_name: '',
      // last_name: '',
      phone: '',
      address: '',
      // city: '',
      // country: '',
      // zip_code: '',
      role: 'customer',
      status: 'active'
    });
    setEditingUser(null);
    setErrors({});
  };

  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format role badge
  const getRoleBadge = (role: string) => {
    const roleConfig = {
      admin: { class: 'bg-danger', label: 'Admin' },
      manager: { class: 'bg-warning', label: 'Manager' },
      customer: { class: 'bg-primary', label: 'Customer' }
    };
    
    const config = roleConfig[role as keyof typeof roleConfig] || { class: 'bg-secondary', label: role };
    return <span className={`badge ${config.class}`}>{config.label}</span>;
  };

  // Format status badge
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { class: 'bg-success', label: 'Active' },
      inactive: { class: 'bg-secondary', label: 'Inactive' },
      suspended: { class: 'bg-danger', label: 'Suspended' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || { class: 'bg-secondary', label: status };
    return <span className={`badge ${config.class}`}>{config.label}</span>;
  };

  // Mock data for fallback
  // const getMockUsers = (): User[] => {
  //   return [
  //     {
  //       id: 1,
  //       name: 'admin_user',
  //       email: 'admin@example.com',
  //       first_name: 'John',
  //       last_name: 'Doe',
  //       phone: '+1234567890',
  //       address: '123 Main St',
  //       city: 'New York',
  //       country: 'USA',
  //       zip_code: '10001',
  //       role: 'admin',
  //       status: 'active',
  //       email_verified: true,
  //       last_login: '2024-01-15T10:30:00Z',
  //       created_at: '2024-01-01T00:00:00Z',
  //       updated_at: '2024-01-15T10:30:00Z',
  //       order_count: 15,
  //       total_spent: 2999.99
  //     },
  //     {
  //       id: 2,
  //       name: 'jane_smith',
  //       email: 'jane@example.com',
  //       first_name: 'Jane',
  //       last_name: 'Smith',
  //       phone: '+1234567891',
  //       address: '456 Oak Ave',
  //       city: 'Los Angeles',
  //       country: 'USA',
  //       zip_code: '90001',
  //       role: 'customer',
  //       status: 'active',
  //       email_verified: true,
  //       last_login: '2024-01-14T14:20:00Z',
  //       created_at: '2024-01-02T00:00:00Z',
  //       updated_at: '2024-01-14T14:20:00Z',
  //       order_count: 8,
  //       total_spent: 1499.50
  //     }
  //   ];
  // };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <div>
          <h1 className="h2 mb-1">Users Management</h1>
          <p className="text-muted mb-0">Manage system users and permissions</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn btn-primary mt-3 mt-md-0"
        >
          <i className="bi bi-person-plus me-2"></i>
          Add New User
        </button>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-primary">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Users</h6>
                  <h3 className="mb-0">{stats.totalUsers}</h3>
                </div>
                <div className="bg-primary text-white rounded-circle p-3">
                  <i className="bi bi-people fs-4"></i>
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
                  <h6 className="text-muted mb-1">Active Users</h6>
                  <h3 className="mb-0">{stats.activeUsers}</h3>
                </div>
                <div className="bg-success text-white rounded-circle p-3">
                  <i className="bi bi-person-check fs-4"></i>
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
                  <h6 className="text-muted mb-1">Admins</h6>
                  <h3 className="mb-0">{stats.admins}</h3>
                </div>
                <div className="bg-warning text-white rounded-circle p-3">
                  <i className="bi bi-shield-check fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-info">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">New Today</h6>
                  <h3 className="mb-0">{stats.newUsersToday}</h3>
                </div>
                <div className="bg-info text-white rounded-circle p-3">
                  <i className="bi bi-person-plus fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger mb-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {/* Filters Card */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search users by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="customer">Customer</option>
              </select>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="col-md-2">
              <button 
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                  setStatusFilter('all');
                }}
              >
                <i className="bi bi-x-circle me-2"></i>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table Card */}
      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">User</th>
                  <th scope="col">Contact</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col">Last Login</th>
                  <th scope="col" className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.length > 0 ? (
                  currentUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="fw-semibold">#{user.id}</td>
                      <td>
                        <div>
                          <div className="fw-medium">{user.first_name} {user.last_name}</div>
                          <small className="text-muted">@{user.name}</small>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div>{user.email}</div>
                          <small className="text-muted">{user.phone || 'No phone'}</small>
                        </div>
                      </td>
                      <td>{getRoleBadge(user.role)}</td>
                      <td>{getStatusBadge(user.status)}</td>
                      <td className="text-muted">
                        {formatDate(user.last_login)}
                      </td>
                      <td className="text-center">
                        <div className="btn-group btn-group-sm">
                          <button
                            onClick={() => handleEdit(user)}
                            className="btn btn-outline-primary"
                            title="Edit User"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            onClick={() => {
                              setUserToDelete(user);
                              setShowDeleteModal(true);
                            }}
                            className="btn btn-outline-danger"
                            title="Delete User"
                            disabled={user.role === 'admin'} // Prevent deleting admin
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                          <button
                            className="btn btn-outline-info"
                            title="View Profile"
                            onClick={() => window.location.href = `/admin/users/${user.id}`}
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-5">
                      <div className="text-muted">
                        <i className="bi bi-people display-6 d-block mb-3"></i>
                        {searchTerm || roleFilter !== 'all' || statusFilter !== 'all' 
                          ? 'No users found matching your filters.' 
                          : 'No users found.'}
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
                Showing {startIndex + 1}-{Math.min(endIndex, filteredUsers.length)} of {filteredUsers.length} users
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

      {/* Add/Edit User Modal */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingUser ? 'Edit User' : 'Add New User'}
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
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Username <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="username"
                        className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter username"
                        disabled={submitting}
                      />
                      {errors.username && (
                        <div className="invalid-feedback">{errors.username}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        Email <span className="text-danger">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="user@example.com"
                        disabled={submitting}
                      />
                      {errors.email && (
                        <div className="invalid-feedback">{errors.email}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">
                        {editingUser ? 'New Password (leave blank to keep current)' : 'Password'} <span className="text-danger">*</span>
                      </label>
                      <input
                        type="password"
                        name="password"
                        className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Enter password"
                        disabled={submitting}
                      />
                      {errors.password && (
                        <div className="invalid-feedback">{errors.password}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        className="form-control"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+1234567890"
                        disabled={submitting}
                      />
                    </div>
                    
                    {/* <div className="col-md-6 mb-3">
                      <label className="form-label">
                        First Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="first_name"
                        className={`form-control ${errors.first_name ? 'is-invalid' : ''}`}
                        value={formData.first_name}
                        onChange={handleInputChange}
                        placeholder="John"
                        disabled={submitting}
                      />
                      {errors.first_name && (
                        <div className="invalid-feedback">{errors.first_name}</div>
                      )}
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        name="last_name"
                        className="form-control"
                        value={formData.last_name}
                        onChange={handleInputChange}
                        placeholder="Doe"
                        disabled={submitting}
                      />
                    </div> */}
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Role</label>
                      <select
                        name="role"
                        className="form-select"
                        value={formData.role}
                        onChange={handleInputChange}
                        disabled={submitting}
                      >
                        <option value="CUSTOMER">Customer</option>
                        <option value="MANAGER">Manager</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Status</label>
                      <select
                        name="status"
                        className="form-select"
                        value={formData.status}
                        onChange={handleInputChange}
                        disabled={submitting}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                    
                    <div className="col-12 mb-3">
                      <label className="form-label">Address</label>
                      <input
                        type="text"
                        name="address"
                        className="form-control"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="123 Main Street"
                        disabled={submitting}
                      />
                    </div>
                    
                    {/* <div className="col-md-4 mb-3">
                      <label className="form-label">City</label>
                      <input
                        type="text"
                        name="city"
                        className="form-control"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="New York"
                        disabled={submitting}
                      />
                    </div>
                    
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Country</label>
                      <input
                        type="text"
                        name="country"
                        className="form-control"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="USA"
                        disabled={submitting}
                      />
                    </div>
                    
                    <div className="col-md-4 mb-3">
                      <label className="form-label">ZIP Code</label>
                      <input
                        type="text"
                        name="zip_code"
                        className="form-control"
                        value={formData.zip_code}
                        onChange={handleInputChange}
                        placeholder="10001"
                        disabled={submitting}
                      />
                    </div> */}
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
                        {editingUser ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        {editingUser ? 'Update User' : 'Create User'}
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
      {showDeleteModal && userToDelete && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Delete User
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
                  <i className="bi bi-person-x display-1 text-danger"></i>
                </div>
                <h6 className="mb-3">
                  Are you sure you want to delete user "{userToDelete.first_name} {userToDelete.last_name}"?
                </h6>
                <p className="text-muted mb-0">
                  This action cannot be undone. All user data will be permanently deleted.
                </p>
                {userToDelete.role === 'admin' && (
                  <div className="alert alert-warning mt-3">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Warning: This is an admin user. Deleting admin users may affect system access.
                  </div>
                )}
              </div>
              <div className="modal-footer border-0 justify-content-center">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setUserToDelete(null);
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={submitting || userToDelete.role === 'admin'}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-2"></i>
                      Delete User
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