'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FaCheckCircle, FaPrint, FaEnvelope, FaHome, FaShoppingBag } from 'react-icons/fa';
import toast from 'react-hot-toast';
// Add this to your imports in checkout/page.tsx
import { FaTruck } from 'react-icons/fa';
export default function OrderConfirmationPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || 'ORD-000000';
  const [orderDetails, setOrderDetails] = useState({
    id: orderId,
    date: new Date().toLocaleDateString(),
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    total: '₹0.00',
  });

  useEffect(() => {
    // Simulate fetching order details
    const total = localStorage.getItem('lastOrderTotal') || '₹0.00';
    setOrderDetails(prev => ({ ...prev, total }));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Order Confirmation',
        text: `I just placed an order! Order ID: ${orderId}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(`Order ID: ${orderId}\nOrder Date: ${orderDetails.date}\nTotal: ${orderDetails.total}`);
      toast.success('Order details copied to clipboard!');
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="text-center mb-5">
            <div className="display-1 text-success mb-3">
              <FaCheckCircle />
            </div>
            <h1 className="fw-bold">Order Confirmed!</h1>
            <p className="lead">
              Thank you for your purchase. Your order has been successfully placed.
            </p>
            <div className="badge bg-success fs-6 px-4 py-2">
              Order ID: {orderId}
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-4 mb-3">
                  <div className="p-3 bg-light rounded">
                    <FaEnvelope className="text-primary mb-2" size={24} />
                    <h6>Email Confirmation</h6>
                    <small className="text-muted">
                      Sent to your registered email
                    </small>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="p-3 bg-light rounded">
                    <div className="text-warning mb-2">📦</div>
                    <h6>Order Processed</h6>
                    <small className="text-muted">
                      Your order is being prepared
                    </small>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="p-3 bg-light rounded">
                    <FaTruck className="text-info mb-2" size={24} />
                    <h6>Estimated Delivery</h6>
                    <small className="text-muted">
                      {orderDetails.estimatedDelivery}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-4">Order Details</h5>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <h6>Order Information</h6>
                  <table className="table table-sm">
                    <tbody>
                      <tr>
                        <td><strong>Order ID:</strong></td>
                        <td>{orderId}</td>
                      </tr>
                      <tr>
                        <td><strong>Order Date:</strong></td>
                        <td>{orderDetails.date}</td>
                      </tr>
                      <tr>
                        <td><strong>Payment Status:</strong></td>
                        <td><span className="badge bg-success">Paid</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="col-md-6 mb-3">
                  <h6>Order Summary</h6>
                  <table className="table table-sm">
                    <tbody>
                      <tr>
                        <td><strong>Items Total:</strong></td>
                        <td>{orderDetails.total}</td>
                      </tr>
                      <tr>
                        <td><strong>Shipping:</strong></td>
                        <td>FREE</td>
                      </tr>
                      <tr>
                        <td><strong>Tax:</strong></td>
                        <td>Included</td>
                      </tr>
                      <tr className="fw-bold">
                        <td>Total Amount:</td>
                        <td>{orderDetails.total}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-4">What's Next?</h5>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <div className="text-center">
                    <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                         style={{ width: '60px', height: '60px' }}>
                      <span className="text-primary">1</span>
                    </div>
                    <h6>Order Processing</h6>
                    <small className="text-muted">
                      We're preparing your items
                    </small>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="text-center">
                    <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                         style={{ width: '60px', height: '60px' }}>
                      <span className="text-primary">2</span>
                    </div>
                    <h6>Shipping</h6>
                    <small className="text-muted">
                      Your order will be shipped soon
                    </small>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="text-center">
                    <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                         style={{ width: '60px', height: '60px' }}>
                      <span className="text-primary">3</span>
                    </div>
                    <h6>Delivery</h6>
                    <small className="text-muted">
                      Estimated: {orderDetails.estimatedDelivery}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-3 justify-content-center">
            <button
              onClick={handlePrint}
              className="btn btn-outline-primary"
            >
              <FaPrint className="me-2" />
              Print Invoice
            </button>
            
            <button
              onClick={handleShare}
              className="btn btn-outline-secondary"
            >
              <FaEnvelope className="me-2" />
              Share Details
            </button>
            
            <Link
              href="/products"
              className="btn btn-primary"
            >
              <FaShoppingBag className="me-2" />
              Continue Shopping
            </Link>
            
            <Link
              href="/"
              className="btn btn-outline-success"
            >
              <FaHome className="me-2" />
              Back to Home
            </Link>
          </div>

          <div className="alert alert-info mt-5">
            <h6>Need Help?</h6>
            <p className="mb-0">
              If you have any questions about your order, please contact our customer support at 
              <strong> support@estore.com</strong> or call <strong>+91 98765 43210</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}