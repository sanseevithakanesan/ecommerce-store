'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/utils';
import { FaTrash, FaShoppingCart, FaHeart, FaArrowRight } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const [isClient, setIsClient] = useState(false);
  const wishlistItems = useWishlistStore((state) => state.items);
  const removeFromWishlist = useWishlistStore((state) => state.removeItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const addToCart = useCartStore((state) => state.addItem);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleRemoveFromWishlist = (id: number, title: string) => {
    removeFromWishlist(id);
    toast.success(`${title} removed from wishlist`);
  };

  const handleAddToCart = (item: any) => {
    addToCart({
      id: item.id,
      title: item.title,
      price: item.price,
      discount: item.discount,
      image: item.image,
      quantity: 1,
      stock: 10, // Default stock since we don't have it in wishlist
      slug: item.slug,
    });
    toast.success(`${item.title} added to cart`);
  };

  const handleMoveAllToCart = () => {
    wishlistItems.forEach(item => {
      addToCart({
        id: item.id,
        title: item.title,
        price: item.price,
        discount: item.discount,
        image: item.image,
        quantity: 1,
        stock: 10,
        slug: item.slug,
      });
    });
    toast.success('All items moved to cart');
  };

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

  return (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col">
          <h1 className="fw-bold">My Wishlist</h1>
          <p className="text-muted">
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} in wishlist
          </p>
        </div>
        <div className="col-auto">
          {wishlistItems.length > 0 && (
            <button
              onClick={handleMoveAllToCart}
              className="btn btn-primary"
            >
              <FaShoppingCart className="me-2" />
              Move All to Cart
            </button>
          )}
        </div>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-5">
          <FaHeart className="display-1 text-muted mb-4" />
          <h3>Your wishlist is empty</h3>
          <p className="text-muted mb-4">
            Save items you love for later. Add items to your wishlist as you shop.
          </p>
          <Link href="/products" className="btn btn-primary btn-lg">
            <FaArrowRight className="me-2" />
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="row">
            {/* Wishlist Items */}
            <div className="col-lg-9">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th scope="col">Product</th>
                          <th scope="col">Price</th>
                          <th scope="col">Status</th>
                          <th scope="col">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {wishlistItems.map((item) => {
                          const discountedPrice = item.price * (1 - item.discount / 100);
                          
                          return (
                            <tr key={item.id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="position-relative" style={{ width: '80px', height: '80px' }}>
                                    {item.image.startsWith('http') ? (
                                      <img
                                        src={item.image}
                                        alt={item.title}
                                        className="rounded me-3"
                                        style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                                      />
                                    ) : (
                                      <Image
                                        src={item.image}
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
                                    <button
                                      onClick={() => toggleWishlist(item)}
                                      className="btn btn-sm btn-outline-danger mt-2"
                                    >
                                      <FaHeart className="me-1" />
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </td>
                              <td>
                                {item.discount > 0 ? (
                                  <div>
                                    <div className="text-dark fw-bold">
                                      {formatPrice(discountedPrice)}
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
                                <span className="badge bg-success">
                                  Available
                                </span>
                              </td>
                              <td>
                                <div className="d-flex gap-2">
                                  <button
                                    onClick={() => handleAddToCart(item)}
                                    className="btn btn-primary btn-sm"
                                  >
                                    <FaShoppingCart className="me-1" />
                                    Add to Cart
                                  </button>
                                  <button
                                    onClick={() => handleRemoveFromWishlist(item.id, item.title)}
                                    className="btn btn-outline-danger btn-sm"
                                  >
                                    <FaTrash />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-lg-3">
              <div className="card border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
                <div className="card-body">
                  <h5 className="card-title mb-4">Wishlist Summary</h5>
                  
                  <div className="mb-4">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Total Items:</span>
                      <strong>{wishlistItems.length}</strong>
                    </div>
                    
                    <div className="d-flex justify-content-between mb-3">
                      <span>Total Value:</span>
                      <strong>
                        {formatPrice(
                          wishlistItems.reduce((total, item) => {
                            const discountedPrice = item.price * (1 - item.discount / 100);
                            return total + discountedPrice;
                          }, 0)
                        )}
                      </strong>
                    </div>

                    <div className="alert alert-info">
                      <small>
                        Items in your wishlist are saved for later. You can add them to cart anytime.
                      </small>
                    </div>
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      onClick={handleMoveAllToCart}
                      className="btn btn-primary"
                      disabled={wishlistItems.length === 0}
                    >
                      <FaShoppingCart className="me-2" />
                      Move All to Cart
                    </button>
                    <Link
                      href="/products"
                      className="btn btn-outline-primary"
                    >
                      Continue Shopping
                    </Link>
                  </div>

                  <hr className="my-4" />

                  <div className="small text-muted">
                    <h6 className="fw-bold">Tips:</h6>
                    <ul className="ps-3 mb-0">
                      <li>Save items you're interested in</li>
                      <li>Compare prices later</li>
                      <li>Get notified of price drops</li>
                      <li>Share your wishlist with others</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="mt-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold">You might also like</h3>
              <Link href="/products" className="btn btn-outline-primary">
                View More
              </Link>
            </div>
            
            <div className="row g-4">
              {/* Placeholder for recommended products */}
              <div className="col-md-3">
                <div className="card border-0 shadow-sm">
                  <div className="card-body text-center">
                    <div className="bg-light rounded-circle p-4 mb-3 mx-auto" style={{ width: '80px', height: '80px' }}>
                      <FaHeart className="text-muted" size={24} />
                    </div>
                    <p className="text-muted mb-0">
                      Continue shopping to see recommendations
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}