'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { FaShoppingCart, FaHeart, FaUser, FaSearch } from 'react-icons/fa';

export default function Header() {
  const { data: session } = useSession();
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const [searchQuery, setSearchQuery] = useState('');
  
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <header className="sticky-top bg-white shadow-sm">
      <div className="container">
        <nav className="navbar navbar-expand-lg navbar-light">
          <div className="container-fluid">
            <Link className="navbar-brand fw-bold fs-3 text-primary" href="/">
              E-Store
            </Link>
            
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarContent"
              aria-controls="navbarContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse" id="navbarContent">
              {/* Search */}
              <form onSubmit={handleSearch} className="d-flex mx-auto col-lg-5">
                <div className="input-group">
                  <input
                    type="search"
                    className="form-control"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search products"
                  />
                  <button className="btn btn-primary" type="submit">
                    <FaSearch />
                  </button>
                </div>
              </form>

              {/* Navigation */}
              <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <Link className="nav-link" href="/products">
                    Products
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" href="/categories">
                    Categories
                  </Link>
                </li>
                
                {/* User Actions */}
                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle"
                    href="#"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <FaUser className="me-1" />
                    {session?.user?.name || 'Account'}
                  </a>
                  <ul className="dropdown-menu">
                    {session ? (
                      <>
                        <li>
                          <Link className="dropdown-item" href="/profile">
                            Profile
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item" href="/orders">
                            Orders
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item" href="/wishlist">
                            Wishlist
                          </Link>
                        </li>
                        {session.user.role === 'ADMIN' && (
                          <li>
                            <Link className="dropdown-item text-danger" href="/admin/dashboard">
                              Admin Panel
                            </Link>
                          </li>
                        )}
                        <li><hr className="dropdown-divider" /></li>
                        <li>
                            <Link className="dropdown-item text-dark" href="/login">
                              logout
                            </Link>
                          {/* <button
                            className="dropdown-item"
                            onClick={() => signOut({ callbackUrl: '/' })}
                          >
                            Logout
                          </button> */}
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          <Link className="dropdown-item" href="/login">
                            Login
                          </Link>
                        </li>
                        <li>
                          <Link className="dropdown-item" href="/register">
                            Register
                          </Link>
                        </li>
                      </>
                    )}
                  </ul>
                </li>

                {/* Wishlist */}
                <li className="nav-item">
                  <Link className="nav-link position-relative" href="/wishlist">
                    <FaHeart />
                    {wishlistCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                </li>

                {/* Cart */}
                <li className="nav-item">
                  <Link className="nav-link position-relative" href="/cart">
                    <FaShoppingCart />
                    {cartCount > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}