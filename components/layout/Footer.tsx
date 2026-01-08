'use client';

import Link from 'next/link';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaEnvelope, FaPhone } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="bg-dark text-white pt-5 pb-3">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 mb-4">
            <h3 className="fw-bold mb-3">E-Store</h3>
            <p className="text-light">
              Your one-stop destination for all shopping needs. 
              We provide quality products with fast delivery and excellent customer service.
            </p>
            <div className="d-flex gap-3 mt-4">
              <a href="#" className="text-white">
                <FaFacebook size={20} />
              </a>
              <a href="#" className="text-white">
                <FaTwitter size={20} />
              </a>
              <a href="#" className="text-white">
                <FaInstagram size={20} />
              </a>
              <a href="#" className="text-white">
                <FaLinkedin size={20} />
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-6 mb-4">
            <h5 className="fw-bold mb-3">Quick Links</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link href="/" className="text-light text-decoration-none">
                  Home
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/products" className="text-light text-decoration-none">
                  Products
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/categories" className="text-light text-decoration-none">
                  Categories
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/about" className="text-light text-decoration-none">
                  About Us
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/contact" className="text-light text-decoration-none">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="fw-bold mb-3">Customer Service</h5>
            <ul className="list-unstyled">
              <li className="mb-2">
                <Link href="/faq" className="text-light text-decoration-none">
                  FAQ
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/shipping" className="text-light text-decoration-none">
                  Shipping Policy
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/returns" className="text-light text-decoration-none">
                  Return Policy
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/privacy" className="text-light text-decoration-none">
                  Privacy Policy
                </Link>
              </li>
              <li className="mb-2">
                <Link href="/terms" className="text-light text-decoration-none">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6 mb-4">
            <h5 className="fw-bold mb-3">Contact Info</h5>
            <ul className="list-unstyled">
              <li className="mb-3 d-flex align-items-center">
                <FaEnvelope className="me-2" />
                <span>support@estore.com</span>
              </li>
              <li className="mb-3 d-flex align-items-center">
                <FaPhone className="me-2" />
                <span>+91 98765 43210</span>
              </li>
              <li className="mb-3">
                <strong>Address:</strong>
                <p className="mb-0">123 Street, City</p>
                <p className="mb-0">State, Country - 123456</p>
              </li>
            </ul>
          </div>
        </div>

        <hr className="bg-light my-4" />

        <div className="row">
          <div className="col-md-6">
            <p className="mb-0">
              &copy; {new Date().getFullYear()} E-Store. All rights reserved.
            </p>
          </div>
          <div className="col-md-6 text-end">
            <p className="mb-0">
              Designed & Developed with ❤️
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}