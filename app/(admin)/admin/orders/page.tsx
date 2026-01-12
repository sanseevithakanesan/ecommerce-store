'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DecimationOptions } from 'chart.js';

// Type definition

interface User {
  name: string;
  email: string;
  avatar?: string;
}

interface address{
  addressLine1:string,
  addressLine2:string,
  city:string,
  country:string,
  postal_code:string,
  state:string
}

interface Order {
  order_id: number;
  order_number: string;
  order_payment_method:string,
  order_total: number;
  order_status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  order_payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: string;
  created_at: string;
  order_created_at:string,
  items: OrderItem[];
  user: User,
  address:address,
  shipping_address: String;
}

interface OrderItem {
  id: number;
  title: string;
  quantity: number;
  price: DecimationOptions;
  subtotal: DecimationOptions;
  image?: string;
}

interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

export default function OrdersPage() {
  // Mock orders data
  // const mockOrders: Order[] = [
  //   {
  //     id: 1,
  //     order_number: 'ORD-2024-001',
  //     name: 'John Doe',
  //     customerEmail: 'john@example.com',
  //     totalAmount: 299.99,
  //     status: 'processing',
  //     paymentStatus: 'paid',
  //     paymentMethod: 'Credit Card',
  //     createdAt: '2024-01-15T10:30:00Z',
  //     items: [
  //       { id: 1, productName: 'Wireless Headphones', quantity: 1, price: 99.99, total: 99.99 },
  //       { id: 2, productName: 'Phone Case', quantity: 2, price: 25.00, total: 50.00 },
  //     ],
  //     shippingAddress: {
  //       street: '123 Main St',
  //       city: 'New York',
  //       state: 'NY',
  //       country: 'USA',
  //       zipCode: '10001'
  //     }
  //   },
  //   {
  //     id: 2,
  //     orderNumber: 'ORD-2024-002',
  //     customerName: 'Jane Smith',
  //     customerEmail: 'jane@example.com',
  //     totalAmount: 149.50,
  //     status: 'shipped',
  //     paymentStatus: 'paid',
  //     paymentMethod: 'PayPal',
  //     createdAt: '2024-01-14T14:20:00Z',
  //     items: [
  //       { id: 3, productName: 'T-Shirt', quantity: 3, price: 19.99, total: 59.97 },
  //       { id: 4, productName: 'Jeans', quantity: 1, price: 89.99, total: 89.99 },
  //     ],
  //     shippingAddress: {
  //       street: '456 Oak Ave',
  //       city: 'Los Angeles',
  //       state: 'CA',
  //       country: 'USA',
  //       zipCode: '90001'
  //     }
  //   },
  //   {
  //     id: 3,
  //     orderNumber: 'ORD-2024-003',
  //     customerName: 'Robert Johnson',
  //     customerEmail: 'robert@example.com',
  //     totalAmount: 89.99,
  //     status: 'pending',
  //     paymentStatus: 'pending',
  //     paymentMethod: 'Cash on Delivery',
  //     createdAt: '2024-01-16T09:15:00Z',
  //     items: [
  //       { id: 5, productName: 'Book: React Guide', quantity: 1, price: 89.99, total: 89.99 },
  //     ],
  //     shippingAddress: {
  //       street: '789 Pine Rd',
  //       city: 'Chicago',
  //       state: 'IL',
  //       country: 'USA',
  //       zipCode: '60007'
  //     }
  //   },
  //   {
  //     id: 4,
  //     orderNumber: 'ORD-2024-004',
  //     customerName: 'Sarah Williams',
  //     customerEmail: 'sarah@example.com',
  //     totalAmount: 450.75,
  //     status: 'delivered',
  //     paymentStatus: 'paid',
  //     paymentMethod: 'Credit Card',
  //     createdAt: '2024-01-13T16:45:00Z',
  //     items: [
  //       { id: 6, productName: 'Laptop', quantity: 1, price: 399.99, total: 399.99 },
  //       { id: 7, productName: 'Mouse', quantity: 1, price: 50.76, total: 50.76 },
  //     ],
  //     shippingAddress: {
  //       street: '321 Elm St',
  //       city: 'Houston',
  //       state: 'TX',
  //       country: 'USA',
  //       zipCode: '77001'
  //     }
  //   },
  //   {
  //     id: 5,
  //     orderNumber: 'ORD-2024-005',
  //     customerName: 'Michael Brown',
  //     customerEmail: 'michael@example.com',
  //     totalAmount: 75.25,
  //     status: 'cancelled',
  //     paymentStatus: 'refunded',
  //     paymentMethod: 'Credit Card',
  //     createdAt: '2024-01-12T11:30:00Z',
  //     items: [
  //       { id: 8, productName: 'USB Cable', quantity: 5, price: 15.05, total: 75.25 },
  //     ],
  //     shippingAddress: {
  //       street: '654 Maple Dr',
  //       city: 'Phoenix',
  //       state: 'AZ',
  //       country: 'USA',
  //       zipCode: '85001'
  //     }
  //   },
  // ];

  // States
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Order status options
  const statusOptions = [
    { value: 'all', label: 'All Status', badgeClass: 'bg-secondary' },
    { value: 'pending', label: 'Pending', badgeClass: 'bg-warning' },
    { value: 'processing', label: 'Processing', badgeClass: 'bg-info' },
    { value: 'shipped', label: 'Shipped', badgeClass: 'bg-primary' },
    { value: 'delivered', label: 'Delivered', badgeClass: 'bg-success' },
    { value: 'cancelled', label: 'Cancelled', badgeClass: 'bg-danger' },
  ];

  // Payment status options
  const paymentStatusOptions = [
    { value: 'pending', label: 'Pending', badgeClass: 'bg-warning' },
    { value: 'paid', label: 'Paid', badgeClass: 'bg-success' },
    { value: 'failed', label: 'Failed', badgeClass: 'bg-danger' },
    { value: 'refunded', label: 'Refunded', badgeClass: 'bg-secondary' },
  ];

  // Date filter options
  const dateOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
  ];

  const fetchOrders =async () =>{
    setLoading(true);
    try{
      const response = await fetch('/api/admin/orders');
      if (!response.ok) throw new Error('Failed to fetch products');
      
      const data  = await  response.json();
      console.log('data',data.orders)
      setOrders(data.orders)
    }catch(error){

    }
  }
  // Simulate API fetch
  useEffect(() => {
    setLoading(true);
    fetchOrders();
    setTimeout(() => {
      //setOrders(mockOrders);
      setLoading(false);
    }, 500);
  }, []);

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.order_status === statusFilter;
    
    // Date filtering logic (simplified)
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const orderDate = new Date(order.order_created_at);
      const now = new Date();
      
      if (dateFilter === 'today') {
        matchesDate = orderDate.toDateString() === now.toDateString();
      } else if (dateFilter === 'week') {
        const weekAgo = new Date(now.setDate(now.getDate() - 7));
        matchesDate = orderDate >= weekAgo;
      } else if (dateFilter === 'month') {
        const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
        matchesDate = orderDate >= monthAgo;
      }
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  // Calculate stats
  const stats = {
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + Number(order.order_total), 0),
    pendingOrders: orders.filter(order => order.order_status === 'pending').length,
    todayOrders: orders.filter(order => {
      const orderDate = new Date(order.order_created_at).toDateString();
      const today = new Date().toDateString();
      return orderDate === today;
    }).length,
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format currency
  const formatCurrency = (amount: any) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Update order status
  const updateOrderStatus = (orderId: number, newStatus: Order['order_status']) => {
    setOrders(orders.map(order => 
      order.order_id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  // Update payment status
  const updatePaymentStatus = (orderId: number, newStatus: Order['order_payment_status']) => {
    setOrders(orders.map(order => 
      order.order_id === orderId ? { ...order, payment_status: newStatus } : order
    ));
  };

  // View order details
  const viewOrderDetails = (order: Order) => {
    console.log('vieworder',order)
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  // Export orders
  const exportOrders = () => {
    alert('Export functionality would be implemented here');
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4">
        <div>
          <h1 className="h2 mb-1">Orders Management</h1>
          <p className="text-muted mb-0">Manage customer orders and track shipments</p>
        </div>
        <div className="mt-3 mt-md-0">
          <button className="btn btn-success me-2" onClick={exportOrders}>
            <i className="bi bi-download me-2"></i>
            Export Orders
          </button>
          <Link href="/orders/new" className="btn btn-primary">
            <i className="bi bi-plus-circle me-2"></i>
            Create Order
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3 col-sm-6 mb-3">
          <div className="card border-primary">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1">Total Orders</h6>
                  <h3 className="mb-0">{stats.totalOrders}</h3>
                </div>
                <div className="bg-primary text-white rounded-circle p-3">
                  <i className="bi bi-cart fs-4"></i>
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
                  <h6 className="text-muted mb-1">Total Revenue</h6>
                  <h3 className="mb-0">{formatCurrency(stats.totalRevenue)}</h3>
                </div>
                <div className="bg-success text-white rounded-circle p-3">
                  <i className="bi bi-currency-dollar fs-4"></i>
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
                  <h6 className="text-muted mb-1">Pending Orders</h6>
                  <h3 className="mb-0">{stats.pendingOrders}</h3>
                </div>
                <div className="bg-warning text-white rounded-circle p-3">
                  <i className="bi bi-clock fs-4"></i>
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
                  <h6 className="text-muted mb-1">Today's Orders</h6>
                  <h3 className="mb-0">{stats.todayOrders}</h3>
                </div>
                <div className="bg-info text-white rounded-circle p-3">
                  <i className="bi bi-calendar-day fs-4"></i>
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
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search orders, customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <select
                className="form-select"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                {dateOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <button 
                className="btn btn-outline-secondary w-100"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setDateFilter('all');
                }}
              >
                <i className="bi bi-x-circle me-2"></i>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table Card */}
      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th scope="col">Order #</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Date</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  <th scope="col">Payment</th>
                  <th scope="col" className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentOrders.length > 0 ? (
                  currentOrders.map((order) => {
                    const statusOption = statusOptions.find(opt => opt.value === order.order_status);
                    const paymentOption = paymentStatusOptions.find(opt => opt.value === order.order_payment_status);
                    console.log('paymentOption',order)
                    return (
                      <tr key={order.order_id}>
                        <td>
                          <div className="fw-semibold">{order.order_number}</div>
                          <small className="text-muted">ID: #{order.order_id}</small>
                        </td>
                        <td>
                          <div className="fw-medium">{order.user.name}</div>
                          <small className="text-muted">{order.user.email}</small>
                        </td>
                        <td className="text-muted">
                          {formatDate(order.order_created_at)}
                        </td>
                        <td className="fw-semibold">
                          {formatCurrency(order.order_total)}
                        </td>
                        <td>
                          <select
                            className={`form-select form-select-sm ${statusOption?.badgeClass.replace('bg-', 'border-')}`}
                            value={order.order_status}
                            onChange={(e) => updateOrderStatus(order.order_id, e.target.value as Order['order_status'])}
                            style={{ width: 'auto' }}
                          >
                            {statusOptions.slice(1).map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
             
                          <span className="text-dark small">
                            {order.order_payment_status}
                          </span>
                        </td>
                        <td className="text-center">
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => viewOrderDetails(order)}
                              className="btn btn-outline-primary"
                              title="View Details"
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button
                              className="btn btn-outline-success"
                              title="Print Invoice"
                              onClick={() => window.print()}
                            >
                              <i className="bi bi-printer"></i>
                            </button>
                            <button
                              className="btn btn-outline-info"
                              title="Track Shipment"
                            >
                              <i className="bi bi-truck"></i>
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
                        {searchTerm || statusFilter !== 'all' || dateFilter !== 'all' 
                          ? 'No orders found matching your filters.' 
                          : 'No orders found.'}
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
                Showing {startIndex + 1}-{Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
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

      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Order Details: {selectedOrder.order_number}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowOrderModal(false)}
                ></button>
              </div>
              <div className="modal-body">
          
                <div className="row mb-4">
                  <div className="col-md-6">
                    <h6>Customer Information</h6>
                    <p className="mb-1">
                      <strong>Name:</strong> {selectedOrder.user.name}
                    </p>
                    <p className="mb-1">
                      <strong>Email:</strong> {selectedOrder.user.email}
                    </p>
                    <p className="mb-0">
                      <strong>Order Date:</strong> {formatDate(selectedOrder.order_created_at)}
                    </p>
                  </div>
                  <div className="col-md-6">
                    <h6>Order Summary</h6>
                    <p className="mb-1">
                      <strong>Order Total:</strong> {formatCurrency(selectedOrder.order_total)}
                    </p>
                    <p className="mb-1">
                      <strong>Payment Method:</strong> {selectedOrder.order_payment_method}
                    </p>
                    <p className="mb-0">
                      <strong>Payment Status:</strong>{' '}
                      <span className={`badge ${paymentStatusOptions.find(p => p.value === selectedOrder.order_payment_status)?.badgeClass}`}>
                        {selectedOrder?.order_payment_status?.toUpperCase()}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="card mb-4">
                  <div className="card-header">
                    <h6 className="mb-0">Shipping Address</h6>
                  </div>
                  <div className="card-body">
                    <p className="mb-1">{selectedOrder.address.addressLine1}</p>
                    <p className="mb-1">{selectedOrder.address.addressLine2}</p>
                    <p className="mb-1">{selectedOrder.address.city}</p>
                    <p className="mb-1">{selectedOrder.address.state}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="card">
                  <div className="card-header">
                    <h6 className="mb-0">Order Items</h6>
                  </div>
                  <div className="card-body">
                    <div className="table-responsive">
                      <table className="table table-sm">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th className="text-center">Quantity</th>
                            <th className="text-end">Price</th>
                            <th className="text-end">Total</th>
                            <th className="text-end">Image</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedOrder.items.map((item) => (
                            <tr key={item.id}>
                              <td>{item.title}</td>
                              <td className="text-center">{item.quantity}</td>
                              <td className="text-end">{formatCurrency(item.price)}</td>
                              <td className="text-end">{formatCurrency(item.subtotal)}</td>
                              <td className="text-end">
                                <img
                                  src={item.image || "/placeholder.png"}
                                  alt={item.title}
                                  style={{
                                    width: "50px",
                                    height: "50px",
                                    objectFit: "cover",
                                    borderRadius: "6px"
                                  }}
                                  className="h-12 w-12 object-cover rounded"
                                />
                              </td>
                              
                            </tr>
                          ))}
                     
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
              {/* <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowOrderModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => window.print()}
                >
                  <i className="bi bi-printer me-2"></i>
                  Print Invoice
                </button>
              </div> */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}