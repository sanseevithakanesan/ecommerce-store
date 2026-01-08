import Image from 'next/image';
import Link from 'next/link';
import { FaArrowRight, FaStar, FaShoppingCart, FaEye } from 'react-icons/fa';
import { query } from '@/lib/db';
import ProductCard from '@/components/product/ProductCard';

export default async function Home() {
  // Fetch featured products
  const featuredProducts = await query<any[]>(`
    SELECT p.*, c.name as category_name 
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = TRUE 
    ORDER BY p.created_at DESC 
    LIMIT 8
  `);

  // Fetch categories
  const categories = await query<any[]>(`
    SELECT * FROM categories 
    WHERE parent_id IS NULL 
    ORDER BY created_at DESC 
    LIMIT 6
  `);

  return (
    <div className="container-fluid p-0">
      {/* Hero Section */}
      <section className="bg-primary text-white py-5">
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">
                Welcome to Our E-Commerce Store
              </h1>
              <p className="lead mb-4">
                Discover amazing products at unbeatable prices. 
                Shop with confidence with our secure checkout and fast delivery.
              </p>
              <Link href="/products" className="btn btn-light btn-lg">
                Shop Now <FaArrowRight className="ms-2" />
              </Link>
            </div>
            <div className="col-lg-6">
              <div className="position-relative">
                <Image
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8"
                  alt="Hero Image"
                  width={600}
                  height={400}
                  className="img-fluid rounded shadow"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-5">
        <div className="container">
          <div className="row mb-4">
            <div className="col">
              <h2 className="fw-bold">Shop by Category</h2>
              <p className="text-muted">Browse our wide range of categories</p>
            </div>
            <div className="col-auto">
              <Link href="/categories" className="btn btn-outline-primary">
                View All
              </Link>
            </div>
          </div>

          <div className="row g-4">
            {categories.map((category) => (
              <div key={category.id} className="col-md-4 col-lg-2">
                <Link 
                  href={`/products?category=${category.id}`}
                  className="text-decoration-none"
                >
                  <div className="card border-0 shadow-sm h-100 text-center hover-shadow">
                    <div className="card-body">
                      <div className="mb-3">
                        <Image
                          src={category.image || '/placeholder.jpg'}
                          alt={category.name}
                          width={80}
                          height={80}
                          className="rounded-circle"
                        />
                      </div>
                      <h6 className="card-title text-dark">{category.name}</h6>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="row mb-4">
            <div className="col">
              <h2 className="fw-bold">Featured Products</h2>
              <p className="text-muted">Our handpicked selection for you</p>
            </div>
            <div className="col-auto">
              <Link href="/products" className="btn btn-primary">
                View All Products
              </Link>
            </div>
          </div>

          <div className="row g-4">
            {featuredProducts.map((product) => (
              <div key={product.id} className="col-md-6 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-3 text-center">
              <div className="p-4 bg-white rounded shadow-sm">
                <div className="feature-icon mb-3 text-primary fs-1">🚚</div>
                <h5>Free Shipping</h5>
                <p className="text-muted">On orders over ₹500</p>
              </div>
            </div>
            <div className="col-md-3 text-center">
              <div className="p-4 bg-white rounded shadow-sm">
                <div className="feature-icon mb-3 text-primary fs-1">↩️</div>
                <h5>Easy Returns</h5>
                <p className="text-muted">30-day return policy</p>
              </div>
            </div>
            <div className="col-md-3 text-center">
              <div className="p-4 bg-white rounded shadow-sm">
                <div className="feature-icon mb-3 text-primary fs-1">🔒</div>
                <h5>Secure Payment</h5>
                <p className="text-muted">100% secure payment</p>
              </div>
            </div>
            <div className="col-md-3 text-center">
              <div className="p-4 bg-white rounded shadow-sm">
                <div className="feature-icon mb-3 text-primary fs-1">☎️</div>
                <h5>24/7 Support</h5>
                <p className="text-muted">Dedicated support</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}