'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function HomePage() {
  const [pro,setfeaturedProducts] = useState<any[]>([]);
  const fetchFeaturePro = async () =>{
    try{
      const response = await fetch('/api/home')
      const data = await response.json();
      console.log('data')
      setfeaturedProducts(data);
    
    }catch{

    }
  }
  useEffect(()=>{
    fetchFeaturePro();
  },[])
  // const featuredProducts = [
  //   { id: 1, name: 'Premium Wireless Headphones', price: '$199.99', discount: '$249.99', image: '/images/headphones.jpg', category: 'Electronics', rating: 4.8 },
  //   { id: 2, name: 'Smart Watch Series 5', price: '$299.99', discount: '$349.99', image: '/images/smartwatch.jpg', category: 'Wearables', rating: 4.7 },
  //   { id: 3, name: 'Organic Cotton T-Shirt', price: '$29.99', discount: '$39.99', image: '/images/tshirt.jpg', category: 'Fashion', rating: 4.5 },
  //   { id: 4, name: 'Designer Backpack', price: '$89.99', discount: '$119.99', image: '/images/backpack.jpg', category: 'Accessories', rating: 4.6 },
  // ];

  const categories = [
    { name: 'Electronics', count: 128, icon: '🖥️', color: 'primary' },
    { name: 'Fashion', count: 342, icon: '👕', color: 'danger' },
    { name: 'Home & Kitchen', count: 216, icon: '🏠', color: 'success' },
    { name: 'Beauty', count: 187, icon: '💄', color: 'warning' },
    { name: 'Sports', count: 94, icon: '⚽', color: 'info' },
    { name: 'Books', count: 512, icon: '📚', color: 'secondary' },
  ];

  const promotions = [
    { title: 'FLASH SALE', subtitle: 'UP TO 70% OFF', timeLeft: '23:59:59', bg: 'bg-danger' },
    { title: 'FREE SHIPPING', subtitle: 'ON ORDERS OVER $50', timeLeft: null, bg: 'bg-success' },
    { title: 'NEW ARRIVALS', subtitle: 'FRESH COLLECTION', timeLeft: null, bg: 'bg-info' },
  ];

  return (
    <main>
      {/* Hero Carousel Section */}
      <section className="hero-section">
        <div className="container-fluid px-0">
          <div id="heroCarousel" className="carousel slide" data-bs-ride="carousel">
            <div className="carousel-indicators">
              <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="0" className="active"></button>
              <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="1"></button>
              <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="2"></button>
            </div>
            
            <div className="carousel-inner">
              <div className="carousel-item active">
                <div className="row align-items-center bg-gradient-primary text-white min-vh-75">
                  <div className="col-lg-6 p-5 p-lg-7">
                    <h1 className="display-3 fw-bold mb-4">Summer Sale is Live!</h1>
                    <p className="lead mb-4 opacity-75">Get up to 60% off on premium brands. Limited time offer.</p>
                    <Link href="/shop" className="btn btn-light btn-lg px-5 py-3 fw-bold">
                      Shop Now <i className="bi bi-arrow-right ms-2"></i>
                    </Link>
                  </div>
                  <div className="col-lg-6 d-none d-lg-block">
                    <div className="position-relative h-100 min-vh-50 bg-light"></div>
                  </div>
                </div>
              </div>
              
              <div className="carousel-item">
                <div className="row align-items-center bg-gradient-dark text-white min-vh-75">
                  <div className="col-lg-6 p-5 p-lg-7 order-lg-2">
                    <h1 className="display-3 fw-bold mb-4">New Tech Collection</h1>
                    <p className="lead mb-4 opacity-75">Latest gadgets and smart devices at unbeatable prices.</p>
                    <Link href="/electronics" className="btn btn-outline-light btn-lg px-5 py-3 fw-bold">
                      Explore Tech <i className="bi bi-arrow-right ms-2"></i>
                    </Link>
                  </div>
                  <div className="col-lg-6 d-none d-lg-block order-lg-1">
                    <div className="position-relative h-100 min-vh-50 bg-light"></div>
                  </div>
                </div>
              </div>
            </div>
            
            <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
              <span className="carousel-control-prev-icon"></span>
            </button>
            <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
              <span className="carousel-control-next-icon"></span>
            </button>
          </div>
        </div>
      </section>

      {/* Promotional Banners */}
      <section className="py-4">
        <div className="container">
          <div className="row g-3">
            {promotions.map((promo, index) => (
              <div className="col-md-4" key={index}>
                <div className={`${promo.bg} text-white rounded-3 p-4 h-100 position-relative overflow-hidden`}>
                  <div className="position-relative z-1">
                    <h3 className="fw-bold">{promo.title}</h3>
                    <p className="mb-2">{promo.subtitle}</p>
                    {promo.timeLeft && (
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-clock"></i>
                        <span className="fw-bold">{promo.timeLeft}</span>
                      </div>
                    )}
                  </div>
                  <div className="position-absolute top-0 end-0 h-100 w-50 opacity-10">
                    <div className="bg-white rounded-circle position-absolute" style={{width: '200px', height: '200px', top: '-50px', right: '-50px'}}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-5 py-lg-6">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="display-5 fw-bold mb-2">Shop by Category</h2>
              <p className="text-muted">Discover products from your favorite categories</p>
            </div>
            <Link href="/categories" className="btn btn-link text-decoration-none">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>
          
          <div className="row g-4">
            {categories.map((category, index) => (
              <div className="col-6 col-md-4 col-lg-2" key={index}>
                <Link href={`/category/${category.name.toLowerCase()}`} className="text-decoration-none">
                  <div className="card border-0 shadow-sm h-100 hover-lift">
                    <div className="card-body text-center p-4">
                      <div className={`mb-3 text-${category.color}`} style={{fontSize: '2.5rem'}}>
                        {category.icon}
                      </div>
                      <h3 className="h6 fw-bold mb-1 text-dark">{category.name}</h3>
                      <p className="text-muted small mb-0">{category.count} products</p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-5 py-lg-6 bg-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="display-5 fw-bold mb-2">Featured Products</h2>
              <p className="text-muted">Bestsellers and customer favorites</p>
            </div>
            <Link href="/products" className="btn btn-primary">
              View All Products
            </Link>
          </div>
          
          <div className="row g-4">
            {pro.map((product) => (
              <div className="col-md-6 col-lg-3" key={product.id}>
                <div className="card product-card h-100 border-0 shadow-sm hover-lift">
                  <div className="position-relative overflow-hidden bg-light" style={{paddingTop: '100%'}}>
                    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center">
                        
                        <div className="position-relative" style={{ height: '200px' }}>
                          <img
                            src={product?.images}
                            alt={product?.name}
                            className="card-img-top"
                            style={{ objectFit: 'cover' }}
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        </div>
                    </div>
                    <div className="position-absolute top-0 end-0 p-3">
                      <button className="btn btn-outline-secondary btn-sm rounded-circle">
                        <i className="bi bi-heart"></i>
                      </button>
                    </div>
                    {product.discount && (
                      <div className="position-absolute top-0 start-0 m-3">
                        <span className="badge bg-danger">SALE</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center mb-2">
                      <span className="badge bg-light text-dark me-2">{product.category}</span>
                      <div className="d-flex text-warning ms-auto">
                        {'★'.repeat(Math.floor(product.rating))}
                        <span className="text-muted ms-1 small">{product.rating}</span>
                      </div>
                    </div>
                    
                    <h3 className="h5 fw-bold mb-2">
                      <Link href={`/product/${product.id}`} className="text-decoration-none text-dark">
                        {product.name}
                      </Link>
                    </h3>
                    
                    <div className="d-flex align-items-center">
                      <span className="h4 fw-bold text-primary mb-0">{product.price}</span>
                      {product.discount && (
                        <span className="text-muted text-decoration-line-through ms-2">{product.discount}</span>
                      )}
                      <button className="btn btn-primary ms-auto">
                        <i className="bi bi-cart-plus"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Sale Countdown */}
      <section className="py-5 py-lg-6 bg-gradient-danger text-white">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h2 className="display-4 fw-bold mb-3">Flash Sale Ends In</h2>
              <p className="lead opacity-75 mb-4">Limited time offers on premium products. Don't miss out!</p>
              
              <div className="d-flex gap-3 mb-4">
                <div className="text-center">
                  <div className="bg-white text-dark rounded-3 p-3 mb-2">
                    <span className="display-6 fw-bold">23</span>
                  </div>
                  <span className="small opacity-75">HOURS</span>
                </div>
                <div className="text-center">
                  <div className="bg-white text-dark rounded-3 p-3 mb-2">
                    <span className="display-6 fw-bold">45</span>
                  </div>
                  <span className="small opacity-75">MINUTES</span>
                </div>
                <div className="text-center">
                  <div className="bg-white text-dark rounded-3 p-3 mb-2">
                    <span className="display-6 fw-bold">18</span>
                  </div>
                  <span className="small opacity-75">SECONDS</span>
                </div>
              </div>
              
              <Link href="/flash-sale" className="btn btn-light btn-lg px-5 fw-bold">
                Shop Flash Sale <i className="bi bi-lightning-fill ms-2"></i>
              </Link>
            </div>
            
            <div className="col-lg-6 mt-5 mt-lg-0">
              <div className="row g-3">
                <div className="col-6">
                  <div className="bg-white bg-opacity-10 rounded-3 p-4 text-center">
                    <div className="mb-3">
                      <i className="bi bi-truck display-5"></i>
                    </div>
                    <h4 className="h5 fw-bold">Free Shipping</h4>
                    <p className="small opacity-75 mb-0">On orders over $50</p>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-white bg-opacity-10 rounded-3 p-4 text-center">
                    <div className="mb-3">
                      <i className="bi bi-arrow-clockwise display-5"></i>
                    </div>
                    <h4 className="h5 fw-bold">30-Day Returns</h4>
                    <p className="small opacity-75 mb-0">Easy return policy</p>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-white bg-opacity-10 rounded-3 p-4 text-center">
                    <div className="mb-3">
                      <i className="bi bi-shield-check display-5"></i>
                    </div>
                    <h4 className="h5 fw-bold">Secure Payment</h4>
                    <p className="small opacity-75 mb-0">100% secure</p>
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-white bg-opacity-10 rounded-3 p-4 text-center">
                    <div className="mb-3">
                      <i className="bi bi-headset display-5"></i>
                    </div>
                    <h4 className="h5 fw-bold">24/7 Support</h4>
                    <p className="small opacity-75 mb-0">Customer service</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-5 py-lg-6">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold mb-3">What Our Customers Say</h2>
            <p className="text-muted">Join 50,000+ happy shoppers</p>
          </div>
          
          <div className="row g-4">
            {[1, 2, 3].map((item) => (
              <div className="col-md-4" key={item}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center mb-4">
                      <div className="flex-shrink-0">
                        <div className="rounded-circle bg-light" style={{width: '50px', height: '50px'}}></div>
                      </div>
                      <div className="ms-3">
                        <h5 className="mb-1">sanseevitha</h5>
                        <div className="text-warning">
                          ★★★★★
                        </div>
                      </div>
                    </div>
                    <p className="mb-0">
                      "Amazing quality and fast delivery! The shopping experience was seamless from start to finish."
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-5 py-lg-6 bg-dark text-white">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h2 className="display-5 fw-bold mb-3">Stay Updated</h2>
              <p className="lead mb-4 opacity-75">
                Subscribe to our newsletter and get 15% off your first order!
              </p>
              
              <form className="row g-2 justify-content-center">
                <div className="col-sm-8">
                  <div className="input-group">
                    <input 
                      type="email" 
                      className="form-control form-control-lg" 
                      placeholder="Enter your email" 
                    />
                    <button className="btn btn-primary btn-lg" type="submit">
                      Subscribe
                    </button>
                  </div>
                  <p className="small opacity-75 mt-3 mb-0">
                    By subscribing, you agree to our Privacy Policy
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}