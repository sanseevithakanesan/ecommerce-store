'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaArrowRight, FaBox } from 'react-icons/fa';

interface Category {
  id: number;
  name: string;
  slug: string;
  image: string;
  parent_id: number | null;
  product_count: number;
  parent_name: string | null;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/categories');
      
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const mainCategories = categories.filter(cat => cat.parent_id === null);
  const subCategories = categories.filter(cat => cat.parent_id !== null);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading categories...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          <h5>Error</h5>
          <p>{error}</p>
          <button 
            onClick={fetchCategories}
            className="btn btn-outline-danger"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col">
          <h1 className="fw-bold">Shop by Category</h1>
          <p className="text-muted">
            Browse our wide range of product categories
          </p>
        </div>
      </div>

      {/* Main Categories */}
      <div className="mb-5">
        <h2 className="mb-4">Main Categories</h2>
        <div className="row g-4">
          {mainCategories.map((category) => (
            <div key={category.id} className="col-md-6 col-lg-4">
              <Link 
                href={`/products?category=${category.id}`}
                className="text-decoration-none"
              >
                <div className="card border-0 shadow-sm h-100 hover-shadow">
                  <div className="position-relative" style={{ height: '200px' }}>
                    <Image
                      src={category.image || '/placeholder.jpg'}
                      alt={category.name}
                      fill
                      className="card-img-top"
                      style={{ objectFit: 'cover' }}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title text-dark">{category.name}</h5>
                    <div className="mt-auto d-flex justify-content-between align-items-center">
                      <span className="badge bg-primary">
                        {category.product_count} products
                      </span>
                      <FaArrowRight className="text-primary" />
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-categories */}
      {subCategories.length > 0 && (
        <div className="mb-5">
          <h2 className="mb-4">Sub-categories</h2>
          <div className="row g-3">
            {subCategories.map((category) => (
              <div key={category.id} className="col-md-4 col-lg-3">
                <Link 
                  href={`/products?category=${category.id}`}
                  className="text-decoration-none"
                >
                  <div className="card border-0 shadow-sm h-100 hover-shadow">
                    <div className="card-body">
                      <div className="d-flex align-items-center">
                        <div className="bg-light rounded-circle p-3 me-3">
                          <FaBox className="text-primary" />
                        </div>
                        <div>
                          <h6 className="card-title text-dark mb-1">
                            {category.name}
                          </h6>
                          <small className="text-muted">
                            {category.parent_name} • {category.product_count} products
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Categories Found */}
      {categories.length === 0 && (
        <div className="text-center py-5">
          <div className="display-1 text-muted mb-4">
            <FaBox />
          </div>
          <h3>No Categories Found</h3>
          <p className="text-muted">
            No product categories are available at the moment.
          </p>
          <Link href="/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      )}

      {/* Call to Action */}
      <div className="card border-0 bg-light mt-5">
        <div className="card-body text-center py-5">
          <h2 className="fw-bold mb-3">Can't find what you're looking for?</h2>
          <p className="lead mb-4">
            Browse our entire product collection
          </p>
          <Link href="/products" className="btn btn-primary btn-lg">
            View All Products
          </Link>
        </div>
      </div>
    </div>
  );
}