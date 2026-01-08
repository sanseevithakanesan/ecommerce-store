import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

// Database connection
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '', // XAMPP default is empty
  database: 'ecommerce_store',
  port: 3306
};

export async function GET() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    const [users] = await connection.execute(`
      SELECT 
        u.*,
        COUNT(o.id) as order_count,
        SUM(o.total) as total_spent
      FROM users u
      LEFT JOIN orders o ON u.id = o.user_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    
    return NextResponse.json(users);
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch users' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
  let connection;
  try {
    const data = await request.json();
    connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO users (name, email, password, phone, address, Role, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.username,
        data.email,
        data.password, 
        data.phone,
        data.address,
        data.role || 'customer',
        data.status || 'active'
      ]
    );
    
    return NextResponse.json({ message: 'User created successfully', id: (result as any).insertId });
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json(
      { message: 'Failed to create user' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function PUT(request:NextRequest){
  let connection;
  try{
    const data = await request.json();
    connection = await mysql.createConnection(dbConfig);
    const name = data.name;
    const email = data.email;
    const phone = data.phone;
    // const active = data.status;
    const role = data.role;
    const id = data.id;

    const updateParams = [
      name,
      email,
      phone,
      // active,
      role,
      id
    ]

    console.log('updateParams',updateParams)

    await connection.execute<any>(`
      UPDATE users
        SET 
          name = ?,
          email = ?,
          phone = ?,
          role = ?
        WHERE id = ?
          
      `,updateParams)

     return NextResponse.json(
      { 
        message: 'Product updated successfully', 
      },
      { status: 200 }
    );
  }catch{

  }
}



export async function DELETE(request: NextRequest) {
  try {
   
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('No session found');
      return NextResponse.json(
        { error: 'Unauthorized - No session' },
        { status: 401 }
      );
    }
    
    if (session.user.role !== 'ADMIN') {
      console.log('User is not admin:', session.user.role);
      return NextResponse.json(
        { error: 'Unauthorized - Not admin' },
        { status: 401 }
      );
    }

   
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    
    
    if (!id) {
      console.log('User ID is required');
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    
    const existingUser = await query<any[]>(
      "SELECT id, email FROM users WHERE id = ?",
      [id]
    );

    if (existingUser.length === 0) {
      console.log('User not found with ID:', id);
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

   
    await query(`DELETE FROM users WHERE id = ?`, [id]);
    
   

    return NextResponse.json(
      { 
        message: 'User deleted successfully',
        deletedUserId: id 
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('=== ERROR DELETING USER ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    // Handle foreign key constraint errors
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === '23000') {
      console.error('Foreign key constraint error');
      return NextResponse.json(
        { 
          error: 'Cannot delete user because they have related records (orders, etc.)',
          details: 'User has existing orders or other related data'
        },
        { status: 400 }
      );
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
        error: 'Failed to delete user',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

