import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Build query
    let sql = `
      SELECT p.*, c.name as category_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = TRUE
    `;
    const params: any[] = [];

    // Apply filters
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const inStock = searchParams.get('inStock');
    
    if (category) {
      sql += ' AND p.category_id = ?';
      params.push(category);
    }
    
    if (search) {
      sql += ' AND (p.title LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (minPrice) {
      sql += ' AND p.price >= ?';
      params.push(minPrice);
    }
    
    if (maxPrice) {
      sql += ' AND p.price <= ?';
      params.push(maxPrice);
    }
    
    if (inStock) {
      if (inStock === 'true') {
        sql += ' AND p.stock > 0';
      } else if (inStock === 'false') {
        sql += ' AND p.stock = 0';
      }
    }

    // Apply sorting
    const sortBy = searchParams.get('sortBy') || 'newest';
    switch (sortBy) {
      case 'price_low':
        sql += ' ORDER BY p.price ASC';
        break;
      case 'price_high':
        sql += ' ORDER BY p.price DESC';
        break;
      case 'popular':
        sql += ' ORDER BY p.reviews_count DESC';
        break;
      case 'rating':
        sql += ' ORDER BY p.rating DESC';
        break;
      default:
        sql += ' ORDER BY p.created_at DESC';
    }

    // Get total count for pagination
    const countSql = sql.replace('SELECT p.*, c.name as category_name', 'SELECT COUNT(*) as total');
    const [countResult] = await query<any[]>(countSql, params);
    const total = countResult[0]?.total || 0;

    // Apply pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const offset = (page - 1) * limit;
    
    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    // Execute query
    const products = await query<any[]>(sql, params);
    
    return NextResponse.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalItems: total,
    });

  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      slug,
      price,
      discount,
      stock,
      low_stock_alert,
      sku,
      brand,
      short_description,
      description,
      images,
      category_id,
    } = body;

    // Validate required fields
    if (!title || !price || !stock) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Insert product
    const result = await query<any>(
      `INSERT INTO products (
        title, slug, price, discount, stock, low_stock_alert,
        sku, brand, short_description, description, images, category_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        slug,
        price,
        discount || 0,
        stock,
        low_stock_alert || 10,
        sku,
        brand,
        short_description,
        description,
        JSON.stringify(images || []),
        category_id,
      ]
    );

    // Add stock history entry
    if (stock > 0) {
      await query(
        `INSERT INTO stock_history 
        (product_id, change_qty, reason, notes) 
        VALUES (?, ?, 'PURCHASE', 'Initial stock')`,
        [result.insertId, stock]
      );
    }

    return NextResponse.json(
      { 
        message: 'Product created successfully',
        productId: result.insertId 
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Error creating product:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'Product with this slug or SKU already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}