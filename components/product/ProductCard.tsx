'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FaStar, FaHeart, FaShoppingCart, FaEye } from 'react-icons/fa';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: {
    id: number;
    title: string;
    slug: string;
    price: number;
    discount: number;
    images: string;
    stock: number;
    rating: number;
    reviews_count: number;
    category_name?: string;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const isInWishlist = useWishlistStore((state) => 
    state.isInWishlist(product.id)
  );
  console.log('productCard',product)

  const imageUrl = product?.images && product.images.length > 0
    ? product.images
    : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e';

  const discountedPrice = product.price * (1 - product.discount / 100);

  const handleAddToCart = () => {
    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    
 
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      discount: product.discount,
      image: imageUrl,
      quantity: 1,
      stock: product.stock,
      slug: product.slug,
    });

    toast.success('Added to cart!');
  };

  const handleWishlistToggle = () => {
    toggleWishlist({
      id: product.id,
      title: product.title,
      price: product.price,
      discount: product.discount,
      image:imageUrl,
      slug: product.slug,
      stock:product.stock
    });

    toast.success(
      isInWishlist 
        ? 'Removed from wishlist' 
        : 'Added to wishlist!'
    );
  };

  return (
    <div className="card h-100 border-0 shadow-sm hover-shadow transition-all">
      <div className="position-relative">
        <Link href={`/products/${product.slug}`}>
          <Image
            src={imageUrl}
            alt={product.title}
            width={300}
            height={200}
            className="card-img-top"
            style={{ objectFit: 'cover', height: '200px' }}
          />
        </Link>
        
        {product.discount > 0 && (
          <span className="position-absolute top-0 start-0 bg-danger text-white px-2 py-1 m-2 rounded">
            -{product.discount}%
          </span>
        )}
        
        <button
          onClick={handleWishlistToggle}
          className={`position-absolute top-0 end-0 m-2 btn btn-light btn-sm rounded-circle ${
            isInWishlist ? 'text-danger' : 'text-muted'
          }`}
        >
          <FaHeart />
        </button>

        {product.stock === 0 && (
          <div className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-50 text-white text-center py-1">
            Out of Stock
          </div>
        )}
      </div>

      <div className="card-body d-flex flex-column">
        <div className="mb-2">
          {product.category_name && (
            <span className="badge bg-secondary mb-2">
              {product.category_name}
            </span>
          )}
        </div>

        <h6 className="card-title">
          <Link 
            href={`/products/${product.slug}`}
            className="text-dark text-decoration-none"
          >
            {product.title}
          </Link>
        </h6>

        <div className="d-flex align-items-center mb-2">
          <div className="text-warning">
            {[...Array(5)].map((_, i) => (
              <FaStar
                key={i}
                className={i < Math.floor(product.rating) ? 'fill-warning' : 'text-muted'}
                size={14}
              />
            ))}
          </div>
          <small className="text-muted ms-2">
            ({product.reviews_count})
          </small>
        </div>

        <div className="mt-auto">
          <div className="d-flex align-items-center mb-3">
            {product.discount > 0 ? (
              <>
                <span className="fs-5 fw-bold text-dark">
                  {formatPrice(discountedPrice)}
                </span>
                <span className="text-muted text-decoration-line-through ms-2">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="fs-5 fw-bold text-dark">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="btn btn-primary btn-sm flex-fill"
            >
              <FaShoppingCart className="me-2" />
              Add to Cart
            </button>
            {/* <Link
              href={`/products/${product.slug}`}
              className="btn btn-outline-primary btn-sm"
            >
              <FaEye />
            </Link> */}
          </div>
        </div>
      </div>
    </div>
  );
}