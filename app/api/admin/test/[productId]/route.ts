
import { NextResponse,NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(req: Request, context: { params: Promise<{ productId: string }> }) {
  try {
    const { productId } = await context.params; // Promise unwrap 
    const id = Number(productId);

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized - No session' }, { status: 401 });
    }
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized - Not admin' }, { status: 401 });
    }

    const [product] = await query<any[]>(`SELECT * FROM products WHERE id = ?`, [id]);
    console.log("DB result:", product);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);

  } catch (error) {
    console.error('Error in GET /api/admin/test/[productId]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}



export async function PUT(request: NextRequest) {
  try {
    console.log('=== PRODUCT UPDATE API CALLED ===');
    
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('No session found for PUT');
      return NextResponse.json(
        { error: 'Unauthorized - No session' },
        { status: 401 }
      );
    }
    
    if (session.user.role !== 'ADMIN') {
      console.log('User is not admin for PUT:', session.user.role);
      return NextResponse.json(
        { error: 'Unauthorized - Not admin' },
        { status: 401 }
      );
    }

    console.log('User authorized for PUT:', session.user.email);

    
    const body = await request.json();
    console.log('Update request body:', body);

    const brand = body.brand;
    const category_id = body.category_id;
    const compare_at_price = body.compare_at_price;
    const cost_price = body.cost_price;
    const description = body.description;
    const dimension = body.dimension;
    const discount = body.discount;
    const id = body.id;
    const images = body.images;
    const is_active = body.is_active;
    const is_featured = body.is_featured;
    const low_stock_alert = body.low_stock_alert
    const meta_description = body.meta_description;
    const meta_keywords=body.meta_keywords;
    const meta_title =  body.meta_title;
    const name = body.name;
    const price= body.price;
    const rating = body.rating;
    const reviews_count = body.reviews_count;
    const selling_price = body.selling_price;
    const short_description = body.short_description;
    const sku = body.sku;
    const slug = body.slug;
    const stock = body.stock;
    const stock_quantity = body.stock_quantity;
    const title = body.title;
    const updated_at = body.updated_at;
    const weight = body.weight;

    
    const existingProduct = await query<any[]>(`
      SELECT id FROM products WHERE id = ?
    `, [id]);

    if (existingProduct.length === 0) {
      console.log('Product not found:', id);
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    if (sku) {
      try {
        console.log('Checking SKU for update:', sku);
        const duplicateSku = await query<any[]>(`
          SELECT id FROM products WHERE sku = ? AND id != ?
        `, [sku, id]);

        if (duplicateSku.length > 0) {
          console.log('SKU already exists for another product');
          return NextResponse.json(
            { error: 'SKU already exists for another product' },
            { status: 400 }
          );
        }
      } catch (error) {
        console.error('Error checking SKU for update:', error);
      }
    }

    await query<any>(`
      UPDATE products 
      SET 
        title = ?,
        slug = ?,
        low_stock_alert = ?,
        brand = ?,
        short_description = ?,
        description = ?,
        rating = ?,
        reviews_count = ?,
        updated_at = ?,
        is_featured = ?,
        weight = ?,
        dimension = ?,
        cost_price = ?,
        selling_price = ?,
        compare_at_price = ?,
        meta_title = ?,
        meta_description = ?,
        meta_keywords = ?,
        price = ?,
        stock = ?,
        category_id = ?,
        images = ?,
        sku = ?,
        discount = ?,
        is_active = ?
      WHERE id = ?
    `, [
      title, 
      slug,
      low_stock_alert,
      brand,
      short_description,
      description, 
      rating,
      reviews_count,
      updated_at,
      is_featured,
      weight,
      dimension,
      cost_price,
      selling_price,
      compare_at_price,
      meta_title,
      meta_description,
      meta_keywords,
      parseFloat(price),
      parseInt(stock),
      parseInt(category_id),
      images, 
      sku,
      discount,
      is_active,
      id 
    ]);


    
    const updatedProduct = await query<any[]>(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [id]);

    return NextResponse.json(
      { 
        message: 'Product updated successfully', 
        product: updatedProduct[0] 
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('=== ERROR UPDATING PRODUCT ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.code) {
      console.error('Error code:', error.code);
    }
    
    if (error.sqlMessage) {
      console.error('SQL Error:', error.sqlMessage);
      return NextResponse.json(
        { 
          error: 'Database error',
          details: process.env.NODE_ENV === 'development' ? error.sqlMessage : undefined 
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined 
      },
      { status: 500 }
    );
  }
}


export async function DELETE(request:NextRequest){
  try{
    const body = await request.json();
    const id =  body.id;
    const existingProduct = await query<any[]>(
     "SELECT title FROM products"
    )
    if (existingProduct.length === 0) {
      console.log('User not found with ID:', id);
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    await query(`DELETE FROM products WHERE id = ?`, [id]);
    return NextResponse.json(
      { 
        message: 'User deleted successfully',
        deletedUserId: id 
      },
      { status: 200 }
    );
  }catch{

  }
}


