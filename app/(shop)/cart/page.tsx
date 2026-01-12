'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import { FaTrash, FaPlus, FaMinus, FaShoppingBag } from 'react-icons/fa';
import toast from 'react-hot-toast';

// Helper function to safely extract image URL
const getSafeImageUrl = (imageData: any): string => {
  try {
    // If it's already a string URL
    if (typeof imageData === 'string') {
      // Check if it's a JSON string
      if (imageData.startsWith('[') || imageData.startsWith('{')) {
        const parsed = JSON.parse(imageData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed[0];
        }
        if (typeof parsed === 'string') {
          return parsed;
        }
      }
      // Check if it's a valid URL
      if (imageData.startsWith('http://') || imageData.startsWith('https://')) {
        return imageData;
      }
      // Check if it's a relative path
      if (imageData.startsWith('/')) {
        return imageData;
      }
    }
    
    // If it's an array
    if (Array.isArray(imageData) && imageData.length > 0) {
      return imageData[0];
    }
    
    // Default placeholder
    return '/placeholder.jpg';
  } catch (error) {
    console.error('Error parsing image URL:', error);
    return '/placeholder.jpg';
  }
};

export default function CartPage() {
  const [isClient, setIsClient] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getTotal,
    getSubtotal,
    getDiscount,
    getTotalItems,
  } = useCartStore();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleUpdateQuantity = (id: number, quantity: number) => {
    console.log('quantity',quantity)
    if (quantity < 1) {
      removeItem(id);
      toast.success('Item removed from cart');
    } else {
      updateQuantity(id, quantity);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    try {
      // Simulate coupon validation
      toast.error('Coupon functionality not implemented yet');
    } catch (error) {
      toast.error('Failed to apply coupon');
    }
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    return 0;
  };

  const couponDiscount = calculateDiscount();
  const subtotal = getSubtotal();
  const itemDiscount = getDiscount();
  const totalDiscount = itemDiscount + couponDiscount;
  const taxRate = 18;
  const tax = ((subtotal - totalDiscount) * taxRate) / 100;
  const freeShippingLimit = 500;
  const shippingCharge = 50;
  const finalShipping = subtotal >= freeShippingLimit ? 0 : shippingCharge;
  const grandTotal = subtotal - totalDiscount + tax + finalShipping;

  console.log('items',items)
  if (!isClient) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <FaShoppingBag className="display-1 text-muted mb-4" />
          <h3>Your cart is empty</h3>
          <p className="text-muted mb-4">
            Looks like you haven't added any items to your cart yet.
          </p>
          <Link href="/products" className="btn btn-primary btn-lg">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="mb-4">Shopping Cart</h1>
      
      <div className="row">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Price</th>
                      <th scope="col">Quantity</th>
                      <th scope="col">Total</th>
                      <th scope="col"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => {
                      const safeImageUrl = getSafeImageUrl(item.image);
                      
                      return (
                        <tr key={item.id}>
                          <td>
                             
                            <div className="d-flex align-items-center">
                         
                              <div className="position-relative" style={{ width: '80px', height: '80px' }}>
                                {safeImageUrl.startsWith('http') ? (
                                  <img
                                    src={safeImageUrl}
                                    alt={item.title}
                                    className="rounded me-3"
                                    style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                  />
                                ) : (
                                  <Image
                                    src={safeImageUrl}
                                    alt={item.title}
                                    fill
                                    className="rounded me-3"
                                    style={{ objectFit: 'cover' }}
                                    sizes="80px"
                                  />
                                )}
                              </div>
                              <div>
                                <Link
                                  href={`/products/${item.slug}`}
                                  className="text-decoration-none text-dark"
                                >
                                  <h6 className="mb-1">{item.title}</h6>
                                </Link>
                                {item.stock <= 5 && item.stock > 0 && (
                                  <small className="text-warning">
                                    Only {item.stock} left in stock!
                                  </small>
                                )}
                                {item.stock === 0 && (
                                  <small className="text-danger">
                                    Out of stock
                                  </small>
                                )}
                              </div>
                            </div>
                          </td>
                          <td>
                            {item.discount > 0 ? (
                              <div>
                                <div className="text-dark fw-bold">
                                  {formatPrice(
                                    item.price * (1 - item.discount / 100)
                                  )}
                                </div>
                                <small className="text-muted text-decoration-line-through">
                                  {formatPrice(item.price)}
                                </small>
                              </div>
                            ) : (
                              <div className="text-dark fw-bold">
                                {formatPrice(item.price)}
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() =>
                                  handleUpdateQuantity(item.id, item.quantity - 1)
                                }
                              >
                                <FaMinus />
                              </button>
                              <span className="mx-3">{item.quantity}</span>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() =>
                                  handleUpdateQuantity(item.id, item.quantity + 1)
                                }
                                disabled={item.quantity >= item.stock}
                              >
                                <FaPlus />
                              </button>
                            </div>
                          </td>
                          <td className="fw-bold">
                            {formatPrice(
                              item.price *
                                (1 - item.discount / 100) *
                                item.quantity
                            )}
                          </td>
                          <td>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="btn btn-sm btn-outline-danger"
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              <div className="d-flex justify-content-between">
                <Link href="/products" className="btn btn-outline-primary">
                  Continue Shopping
                </Link>
                <button
                  onClick={() => {
                    clearCart();
                    toast.success('Cart cleared');
                  }}
                  className="btn btn-outline-danger"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
            <div className="card-body">
              <h5 className="card-title mb-4">Order Summary</h5>
              
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span>Items ({getTotalItems()}):</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                
                {itemDiscount > 0 && (
                  <div className="d-flex justify-content-between mb-2 text-success">
                    <span>Product Discount:</span>
                    <span>-{formatPrice(itemDiscount)}</span>
                  </div>
                )}

                <div className="mb-3">
                  {appliedCoupon ? (
                    <div className="alert alert-success">
                      <div className="d-flex justify-content-between">
                        <span>Coupon Applied:</span>
                        <strong>{appliedCoupon.code}</strong>
                      </div>
                      <div className="d-flex justify-content-between mt-2">
                        <span>Discount:</span>
                        <span>-{formatPrice(couponDiscount)}</span>
                      </div>
                      <button
                        onClick={() => setAppliedCoupon(null)}
                        className="btn btn-sm btn-outline-danger mt-2"
                      >
                        Remove Coupon
                      </button>
                    </div>
                  ) : (
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                      />
                      <button
                        onClick={handleApplyCoupon}
                        className="btn btn-outline-primary"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span>Tax (18%):</span>
                  <span>{formatPrice(tax)}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span>Shipping:</span>
                  <span>
                    {finalShipping === 0 ? (
                      <span className="text-success">Free Shipping</span>
                    ) : (
                      formatPrice(finalShipping)
                    )}
                  </span>
                </div>

                {subtotal < freeShippingLimit && (
                  <div className="alert alert-info">
                    <small>
                      Add {formatPrice(freeShippingLimit - subtotal)} more to
                      get free shipping!
                    </small>
                  </div>
                )}

                <hr />

                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total:</span>
                  <span className="text-primary">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>

              <div className="d-grid gap-2">
                <Link
                  href="/checkout"
                  className="btn btn-primary btn-lg"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  href="/products"
                  className="btn btn-outline-primary"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}