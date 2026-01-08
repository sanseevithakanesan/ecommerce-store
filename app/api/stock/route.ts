import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { product_id, change_qty, reason, notes } = body;

    if (!product_id || change_qty === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get current stock
    const [product] = await query<any[]>(
      'SELECT stock FROM products WHERE id = ?',
      [product_id]
    );

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const newStock = product.stock + change_qty;
    
    if (newStock < 0) {
      return NextResponse.json(
        { error: 'Stock cannot be negative' },
        { status: 400 }
      );
    }

    // Update stock
    await query(
      'UPDATE products SET stock = ? WHERE id = ?',
      [newStock, product_id]
    );

    // Add to stock history
    await query(
      `INSERT INTO stock_history 
      (product_id, change_qty, reason, notes, created_by) 
      VALUES (?, ?, ?, ?, ?)`,
      [product_id, change_qty, reason, notes, session.user.id]
    );

    return NextResponse.json({
      message: 'Stock updated successfully',
      newStock,
    });

  } catch (error) {
    console.error('Error updating stock:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const product_id = searchParams.get('product_id');
    const limit = parseInt(searchParams.get('limit') || '50');

    let sql = `
            SELECT sh.*, p.title as product_title, u.name as created_by_name
      FROM stock_history sh
      LEFT JOIN products p ON sh.product_id = p.id
      LEFT JOIN users u ON sh.created_by = u.id
    `;
    const params: any[] = [];

    if (product_id) {
      sql += ' WHERE sh.product_id = ?';
      params.push(product_id);
    }

    sql += ' ORDER BY sh.created_at DESC LIMIT ?';
    params.push(limit);

    const history = await query<any[]>(sql, params);

    return NextResponse.json(history);

  } catch (error) {
    console.error('Error fetching stock history:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}