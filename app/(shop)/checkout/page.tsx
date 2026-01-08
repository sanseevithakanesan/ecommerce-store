'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
// Add this to your imports in checkout/page.tsx

import { 
  FaMapMarkerAlt, 
  FaTruck, 
  FaCreditCard, 
  FaCheck, 
  FaLock,
  FaArrowLeft
} from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    shippingAddress: {
      fullName: '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
    },
    shippingMethod: 'standard',
    paymentMethod: 'cod',
    paymentDetails: {
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      nameOnCard: '',
    },
  });

  const cartItems = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const getSubtotal = useCartStore((state) => state.getSubtotal);
  const getDiscount = useCartStore((state) => state.getDiscount);
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    // Redirect if cart is empty
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      router.push('/cart');
      return;
    }

    // Redirect if not authenticated
    if (status === 'unauthenticated') {
      toast.error('Please login to checkout');
      router.push('/login?redirect=/checkout');
      return;
    }

    // Pre-fill user data if available
    if (session?.user) {
      setFormData(prev => ({
        ...prev,
        shippingAddress: {
          ...prev.shippingAddress,
          fullName: session.user.name || '',
        }
      }));
    }
  }, [session, status, cartItems.length, router]);

  // const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  //   const { name, value } = e.target;
    
  //   if (name.includes('.')) {
  //     const [parent, child] = name.split('.');
  //     setFormData(prev => ({
  //       ...prev,
  //       [parent]: {
  //         ...prev[parent as keyof typeof formData],
  //         [child]: value,
  //       },
  //     }));
  //   } else {
  //     setFormData(prev => ({
  //       ...prev,
  //       [name]: value,
  //     }));
  //   }
  // };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  const { name, value } = e.target;
  
  if (name.includes('.')) {
    const [parent, child] = name.split('.');
    
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...(prev[parent as keyof typeof prev] as Record<string, any>),
        [child]: value,
      },
    }));
  } else {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }
};

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1: // Shipping Address validation
        const { fullName, phone, addressLine1, city, state, postalCode } = formData.shippingAddress;
        if (!fullName || !phone || !addressLine1 || !city || !state || !postalCode) {
          toast.error('Please fill in all required shipping information');
          return false;
        }
        if (phone.length < 10) {
          toast.error('Please enter a valid phone number');
          return false;
        }
        return true;

      case 2: // Shipping Method validation
        if (!formData.shippingMethod) {
          toast.error('Please select a shipping method');
          return false;
        }
        return true;

      case 3: // Payment validation
        if (!formData.paymentMethod) {
          toast.error('Please select a payment method');
          return false;
        }
        if (formData.paymentMethod === 'card') {
          const { cardNumber, expiryDate, cvv, nameOnCard } = formData.paymentDetails;
          if (!cardNumber || !expiryDate || !cvv || !nameOnCard) {
            toast.error('Please fill in all card details');
            return false;
          }
          if (cardNumber.replace(/\s/g, '').length !== 16) {
            toast.error('Please enter a valid 16-digit card number');
            return false;
          }
        }
        return true;

      default:
        return true;
    }
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handlePlaceOrder = async () => {
    if (!validateStep(3)) return;
  
    console.log('handleplaceorderwork')
    try {
      setLoading(true);

      // Calculate order totals
      const subtotal = getSubtotal();
      const discount = getDiscount();
      const tax = ((subtotal - discount) * 18) / 100;
      const shipping = subtotal >= 500 ? 0 : 50;
      const total = subtotal - discount + tax + shipping;
 // Generate order ID for demo
      const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      // Prepare order data
      const orderData = {
        orderId:orderId,
        userId: session?.user?.id,
        shippingAddress: formData.shippingAddress,
        shippingMethod: formData.shippingMethod,
        paymentMethod: formData.paymentMethod,
        items: cartItems.map(item => ({
          productId: item.id,
          title: item.title,
          price: item.price,
          discount: item.discount,
          quantity: item.quantity,
          image: item.image,
        })),
        totals: {
          subtotal,
          discount,
          tax,
          shipping,
          total,
        },
      };

    
      const response = await fetch('/api/checkout',{
        method:'POST',
        headers: { 'Content-Type': 'application/json' },
        body:JSON.stringify({
          orderData:orderData
        })
      })

      if(response.ok){

      }
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Clear cart and redirect to success page
      clearCart();
      
      toast.success('Order placed successfully!');
      
     
      
      router.push(`/order-confirmation?id=${orderId}`);
      
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate order summary
  const subtotal = getSubtotal();
  const discount = getDiscount();
  const tax = ((subtotal - discount) * 18) / 100;
  const shipping = subtotal >= 500 ? 0 : 50;
  const total = subtotal - discount + tax + shipping;

  if (status === 'loading') {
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

  if (cartItems.length === 0) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <h3>Your cart is empty</h3>
          <p className="text-muted mb-4">Add items to your cart to checkout</p>
          <Link href="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h1 className="mb-4">Checkout</h1>
      
      {/* Checkout Steps */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row">
            {['Shipping Address', 'Shipping Method', 'Payment', 'Confirmation'].map((step, index) => (
              <div key={step} className="col-3 text-center">
                <div className={`d-flex flex-column align-items-center ${currentStep > index + 1 ? 'text-success' : currentStep === index + 1 ? 'text-primary' : 'text-muted'}`}>
                  <div className={`rounded-circle d-flex align-items-center justify-content-center mb-2 ${currentStep > index + 1 ? 'bg-success' : currentStep === index + 1 ? 'bg-primary' : 'bg-light'}`}
                       style={{ width: '40px', height: '40px' }}>
                    {currentStep > index + 1 ? (
                      <FaCheck className="text-white" />
                    ) : (
                      <span className={currentStep === index + 1 ? 'text-white' : 'text-muted'}>
                        {index + 1}
                      </span>
                    )}
                  </div>
                  <small className="fw-bold">{step}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="row">
        {/* Checkout Form */}
        <div className="col-lg-8 mb-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              {currentStep === 1 && (
                <div>
                  <h4 className="mb-4">
                    <FaMapMarkerAlt className="me-2" />
                    Shipping Address
                  </h4>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.fullName"
                        value={formData.shippingAddress.fullName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Phone Number *</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="shippingAddress.phone"
                        value={formData.shippingAddress.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label">Address Line 1 *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.addressLine1"
                        value={formData.shippingAddress.addressLine1}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label">Address Line 2</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.addressLine2"
                        value={formData.shippingAddress.addressLine2}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">City *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.city"
                        value={formData.shippingAddress.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">State *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.state"
                        value={formData.shippingAddress.state}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Postal Code *</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.postalCode"
                        value={formData.shippingAddress.postalCode}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label">Country</label>
                      <input
                        type="text"
                        className="form-control"
                        name="shippingAddress.country"
                        value={formData.shippingAddress.country}
                        onChange={handleInputChange}
                        disabled
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div>
                  <h4 className="mb-4">
                    <FaTruck className="me-2" />
                    Shipping Method
                  </h4>
                  <div className="list-group">
                    <label className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <input
                          type="radio"
                          className="form-check-input me-3"
                          name="shippingMethod"
                          value="standard"
                          checked={formData.shippingMethod === 'standard'}
                          onChange={handleInputChange}
                        />
                        <strong>Standard Shipping</strong>
                        <div className="text-muted">5-7 business days</div>
                      </div>
                      <span className={subtotal >= 500 ? 'text-success' : ''}>
                        {subtotal >= 500 ? 'FREE' : '₹50'}
                      </span>
                    </label>
                    <label className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <input
                          type="radio"
                          className="form-check-input me-3"
                          name="shippingMethod"
                          value="express"
                          checked={formData.shippingMethod === 'express'}
                          onChange={handleInputChange}
                        />
                        <strong>Express Shipping</strong>
                        <div className="text-muted">2-3 business days</div>
                      </div>
                      <span>₹150</span>
                    </label>
                  </div>
                  {subtotal < 500 && (
                    <div className="alert alert-info mt-3">
                      <small>
                        Add {formatPrice(500 - subtotal)} more to get free standard shipping!
                      </small>
                    </div>
                  )}
                </div>
              )}

              {currentStep === 3 && (
                <div>
                  <h4 className="mb-4">
                    <FaCreditCard className="me-2" />
                    Payment Method
                  </h4>
                  <div className="list-group mb-4">
                    <label className="list-group-item">
                      <input
                        type="radio"
                        className="form-check-input me-3"
                        name="paymentMethod"
                        value="cod"
                        checked={formData.paymentMethod === 'cod'}
                        onChange={handleInputChange}
                      />
                      <strong>Cash on Delivery (COD)</strong>
                      <div className="text-muted">Pay when you receive your order</div>
                    </label>
                    <label className="list-group-item">
                      <input
                        type="radio"
                        className="form-check-input me-3"
                        name="paymentMethod"
                        value="card"
                        checked={formData.paymentMethod === 'card'}
                        onChange={handleInputChange}
                      />
                      <strong>Credit/Debit Card</strong>
                      <div className="text-muted">Pay securely with your card</div>
                    </label>
                    <label className="list-group-item">
                      <input
                        type="radio"
                        className="form-check-input me-3"
                        name="paymentMethod"
                        value="upi"
                        checked={formData.paymentMethod === 'upi'}
                        onChange={handleInputChange}
                      />
                      <strong>UPI</strong>
                      <div className="text-muted">Pay using UPI apps</div>
                    </label>
                  </div>

                  {formData.paymentMethod === 'card' && (
                    <div className="card border p-3">
                      <h5 className="mb-3">Card Details</h5>
                      <div className="row">
                        <div className="col-12 mb-3">
                          <label className="form-label">Card Number</label>
                          <input
                            type="text"
                            className="form-control"
                            name="paymentDetails.cardNumber"
                            value={formData.paymentDetails.cardNumber}
                            onChange={handleInputChange}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Expiry Date</label>
                          <input
                            type="text"
                            className="form-control"
                            name="paymentDetails.expiryDate"
                            value={formData.paymentDetails.expiryDate}
                            onChange={handleInputChange}
                            placeholder="MM/YY"
                            maxLength={5}
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label">CVV</label>
                          <input
                            type="text"
                            className="form-control"
                            name="paymentDetails.cvv"
                            value={formData.paymentDetails.cvv}
                            onChange={handleInputChange}
                            placeholder="123"
                            maxLength={4}
                          />
                        </div>
                        <div className="col-12 mb-3">
                          <label className="form-label">Name on Card</label>
                          <input
                            type="text"
                            className="form-control"
                            name="paymentDetails.nameOnCard"
                            value={formData.paymentDetails.nameOnCard}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {formData.paymentMethod === 'upi' && (
                    <div className="alert alert-info">
                      <h6>UPI Payment Instructions:</h6>
                      <ol className="mb-0">
                        <li>Complete your order</li>
                        <li>You will receive a payment link</li>
                        <li>Pay using any UPI app</li>
                        <li>Your order will be confirmed after payment</li>
                      </ol>
                    </div>
                  )}
                </div>
              )}

              {currentStep === 4 && (
                <div>
                  <h4 className="mb-4">
                    <FaCheck className="me-2 text-success" />
                    Order Review
                  </h4>
                  <div className="alert alert-success">
                    <h5 className="alert-heading">Ready to place your order!</h5>
                    <p className="mb-0">
                      Please review your order details below before confirming.
                    </p>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <h6>Shipping Address</h6>
                      <div className="card border p-3">
                        <p className="mb-1"><strong>{formData.shippingAddress.fullName}</strong></p>
                        <p className="mb-1">{formData.shippingAddress.addressLine1}</p>
                        {formData.shippingAddress.addressLine2 && (
                          <p className="mb-1">{formData.shippingAddress.addressLine2}</p>
                        )}
                        <p className="mb-1">
                          {formData.shippingAddress.city}, {formData.shippingAddress.state} {formData.shippingAddress.postalCode}
                        </p>
                        <p className="mb-1">{formData.shippingAddress.country}</p>
                        <p className="mb-0">Phone: {formData.shippingAddress.phone}</p>
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <h6>Shipping & Payment</h6>
                      <div className="card border p-3">
                        <p className="mb-2">
                          <strong>Shipping:</strong>{' '}
                          {formData.shippingMethod === 'standard' ? 'Standard (5-7 days)' : 'Express (2-3 days)'}
                        </p>
                        <p className="mb-0">
                          <strong>Payment:</strong>{' '}
                          {formData.paymentMethod === 'cod' ? 'Cash on Delivery' : 
                           formData.paymentMethod === 'card' ? 'Credit/Debit Card' : 'UPI'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="alert alert-warning">
                    <h6>Important Notes:</h6>
                    <ul className="mb-0">
                      <li>Once placed, orders cannot be cancelled for 30 minutes</li>
                      <li>You will receive order confirmation via email</li>
                      <li>Estimated delivery: {formData.shippingMethod === 'standard' ? '5-7' : '2-3'} business days</li>
                    </ul>
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-between mt-4">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={handlePreviousStep}
                  >
                    <FaArrowLeft className="me-2" />
                    Back
                  </button>
                ) : (
                  <Link href="/cart" className="btn btn-outline-secondary">
                    <FaArrowLeft className="me-2" />
                    Back to Cart
                  </Link>
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNextStep}
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={handlePlaceOrder}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FaLock className="me-2" />
                        Place Order
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
            <div className="card-body">
              <h5 className="card-title mb-4">Order Summary</h5>
              
              <div className="mb-4">
                <div className="d-flex justify-content-between mb-2">
                  <span>Items ({getTotalItems()}):</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                
                {discount > 0 && (
                  <div className="d-flex justify-content-between mb-2 text-success">
                    <span>Discount:</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}

                <div className="d-flex justify-content-between mb-2">
                  <span>Tax (18%):</span>
                  <span>{formatPrice(tax)}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span>Shipping:</span>
                  <span className={shipping === 0 ? 'text-success' : ''}>
                    {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>

                <hr />

                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total:</span>
                  <span className="text-primary">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {/* Cart Items Preview */}
              <div className="mb-4">
                <h6>Order Items</h6>
                <div className="list-group">
                  {cartItems.slice(0, 3).map((item) => (
                    <div key={item.id} className="list-group-item border-0 px-0 py-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="rounded me-2"
                            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                          />
                          <div>
                            <small className="d-block">{item.title}</small>
                            <small className="text-muted">Qty: {item.quantity}</small>
                          </div>
                        </div>
                        <small className="fw-bold">
                          {formatPrice(item.price * (1 - item.discount / 100) * item.quantity)}
                        </small>
                      </div>
                    </div>
                  ))}
                  {cartItems.length > 3 && (
                    <div className="text-center">
                      <small className="text-muted">
                        + {cartItems.length - 3} more items
                      </small>
                    </div>
                  )}
                </div>
              </div>

              <div className="alert alert-info small">
                <FaLock className="me-2" />
                Your payment information is secure and encrypted
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}