import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';



// GET all products
export async function GET(request: NextRequest) {
  try {
    console.log('=== GET PRODUCTS API CALLED ===');
    
    const session = await getServerSession(authOptions);
    
    if (!session) {
      console.log('No session found for GET');
      return NextResponse.json(
        { error: 'Unauthorized - No session' },
        { status: 401 }
      );
    }
    
    if (session.user.role !== 'ADMIN') {
      console.log('User is not admin for GET:', session.user.role);
      return NextResponse.json(
        { error: 'Unauthorized - Not admin' },
        { status: 401 }
      );
    }

    console.log('User authorized for GET:', session.user.email);

    const products = await query<any[]>(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.stock ASC, p.title
    `);

    console.log(`Found ${products.length} products`);
    return NextResponse.json(products);

  } catch (error: any) {
    console.error('=== ERROR FETCHING PRODUCTS ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined 
      },
      { status: 500 }
    );
  }
}

// POST - Add new product
export async function POST(request: NextRequest) {
  try {
    console.log('=== PRODUCT CREATE API CALLED ===');
    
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

    console.log('User authorized:', session.user.email);

    const body = await request.json();
    console.log('Request body:', body);
    
    const { 
      title, 
      description = '', 
      price, 
      stock, 
      category_id, 
      image_url = '', 
      sku = '',
      discount_price = null,
      is_featured = false,
      is_active = true 
    } = body;

    // Validate required fields
    if (!title || !price || !stock || !category_id) {
      console.log('Missing required fields:', { title, price, stock, category_id });
      return NextResponse.json(
        { error: 'Missing required fields: title, price, stock, category_id are required' },
        { status: 400 }
      );
    }

    console.log('Processing product data:', {
      title, 
      price, 
      stock, 
      category_id, 
      sku,
      discount_price,
      is_featured,
      is_active
    });

    // Check if SKU already exists (if provided)
    if (sku) {
      try {
        console.log('Checking SKU:', sku);
        const existingProduct = await query<any[]>(`
          SELECT id FROM products WHERE sku = ?
        `, [sku]);

        if (existingProduct.length > 0) {
          console.log('SKU already exists');
          return NextResponse.json(
            { error: 'SKU already exists' },
            { status: 400 }
          );
        }
      } catch (error) {
        console.error('Error checking SKU:', error);
        // Continue even if SKU check fails
      }
    }

    // Insert new product
    console.log('Inserting product into database...');
    
    const result = await query<any>(`
      INSERT INTO products (
        title, 
        description, 
        price, 
        stock, 
        category_id, 
        images, 
        sku,
        discount,
        is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      title, 
      description, 
      parseFloat(price),  // Ensure it's a number
      parseInt(stock),    // Ensure it's an integer
      parseInt(category_id), // Ensure it's an integer
      image_url, 
      sku,
      discount_price,
      is_active
    ]);

    console.log('Insert successful, ID:', result.insertId);

    // Fetch the newly created product with category name
    const newProduct = await query<any[]>(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [result.insertId]);

    console.log('Product created successfully:', newProduct[0]);

    return NextResponse.json(
      { 
        message: 'Product created successfully', 
        product: newProduct[0] 
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('=== ERROR CREATING PRODUCT ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    // Check for specific database errors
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
    
    if (error.sql) {
      console.error('SQL Query:', error.sql);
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

// PUT - Update product
// export async function PUT(request: NextRequest) {
//   try {
//     console.log('=== PRODUCT UPDATE API CALLED ===');
    
//     const session = await getServerSession(authOptions);
    
//     if (!session) {
//       console.log('No session found for PUT');
//       return NextResponse.json(
//         { error: 'Unauthorized - No session' },
//         { status: 401 }
//       );
//     }
    
//     if (session.user.role !== 'ADMIN') {
//       console.log('User is not admin for PUT:', session.user.role);
//       return NextResponse.json(
//         { error: 'Unauthorized - Not admin' },
//         { status: 401 }
//       );
//     }

//     console.log('User authorized for PUT:', session.user.email);

    
//     const body = await request.json();
//     console.log('Update request body:', body);
    
//     const { 
//       id,
//       title, 
//       description = '', 
//       price, 
//       stock, 
//       category_id, 
//       image_url = '', 
//       sku = '',
//       discount_price = null,
//       is_featured = false,
//       is_active = true 
//     } = body;

//     // Validate required fields
//     // if (!id) {
//     //   console.log('Product ID is required');
//     //   return NextResponse.json(
//     //     { error: 'Product ID is required' },
//     //     { status: 400 }
//     //   );
//     // }

//     // if (!title || !price || !stock || !category_id) {
//     //   console.log('Missing required fields for update:', { id, title, price, stock, category_id });
//     //   return NextResponse.json(
//     //     { error: 'Missing required fields: title, price, stock, category_id are required' },
//     //     { status: 400 }
//     //   );
//     // }

//     // Check if product exists
//     console.log('Checking if product exists:', id);
//     const existingProduct = await query<any[]>(`
//       SELECT id FROM products WHERE id = ?
//     `, [id]);

//     if (existingProduct.length === 0) {
//       console.log('Product not found:', id);
//       return NextResponse.json(
//         { error: 'Product not found' },
//         { status: 404 }
//       );
//     }

//     // Check if SKU already exists for another product (if provided)
//     if (sku) {
//       try {
//         console.log('Checking SKU for update:', sku);
//         const duplicateSku = await query<any[]>(`
//           SELECT id FROM products WHERE sku = ? AND id != ?
//         `, [sku, id]);

//         if (duplicateSku.length > 0) {
//           console.log('SKU already exists for another product');
//           return NextResponse.json(
//             { error: 'SKU already exists for another product' },
//             { status: 400 }
//           );
//         }
//       } catch (error) {
//         console.error('Error checking SKU for update:', error);
//         // Continue even if SKU check fails
//       }
//     }

//     // Update product
//     console.log('Updating product:', id);
    
//     await query<any>(`
//       UPDATE products 
//       SET 
//         title, 
//         description, 
//         price, 
//         stock, 
//         category_id, 
//         images, 
//         sku,
//         discount,
//         is_active
//     `, [
//       title, 
//       description, 
//       parseFloat(price),
//       parseInt(stock),
//       parseInt(category_id),
//       image_url, 
//       sku,
//       discount_price,
//       is_active
//     ]);

//     console.log('Product updated successfully:', id);

//     // Fetch the updated product with category name
//     const updatedProduct = await query<any[]>(`
//       SELECT p.*, c.name as category_name
//       FROM products p
//       LEFT JOIN categories c ON p.category_id = c.id
//       WHERE p.id = ?
//     `, [id]);

//     return NextResponse.json(
//       { 
//         message: 'Product updated successfully', 
//         product: updatedProduct[0] 
//       },
//       { status: 200 }
//     );

//   } catch (error: any) {
//     console.error('=== ERROR UPDATING PRODUCT ===');
//     console.error('Error message:', error.message);
//     console.error('Error stack:', error.stack);
    
//     if (error.code) {
//       console.error('Error code:', error.code);
//     }
    
//     if (error.sqlMessage) {
//       console.error('SQL Error:', error.sqlMessage);
//       return NextResponse.json(
//         { 
//           error: 'Database error',
//           details: process.env.NODE_ENV === 'development' ? error.sqlMessage : undefined 
//         },
//         { status: 500 }
//       );
//     }

//     return NextResponse.json(
//       { 
//         error: 'Internal server error',
//         details: process.env.NODE_ENV === 'development' ? error.message : undefined 
//       },
//       { status: 500 }
//     );
//   }
// }

export async function PUT(request: NextRequest) {
  try {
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
    const body = await request.json();
    const id = body.product_id;
    const description = body.notes || '';
    const quantity = body.change_qty || '';


    // Validate required fields
    if (!id) {
      console.log('Product ID is required');
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

 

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
    const updateParams = [
      description, 
      id  
    ];

   
    await query<any>(`
      UPDATE products 
      SET 
        description = ?
      WHERE id = ?
    `, updateParams);

   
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

// DELETE - Remove product
// export async function DELETE(request: NextRequest) {
//   try {
//     console.log('=== PRODUCT DELETE API CALLED ===');
    
//     const session = await getServerSession(authOptions);
    
//     if (!session) {
//       console.log('No session found for DELETE');
//       return NextResponse.json(
//         { error: 'Unauthorized - No session' },
//         { status: 401 }
//       );
//     }
    
//     if (session.user.role !== 'ADMIN') {
//       console.log('User is not admin for DELETE:', session.user.role);
//       return NextResponse.json(
//         { error: 'Unauthorized - Not admin' },
//         { status: 401 }
//       );
//     }

//     console.log('User authorized for DELETE:', session.user.email);

//     const { searchParams } = new URL(request.url);
//     const id = searchParams.get('id');
//     console.log('Delete request for ID:', id);

//     if (!id) {
//       console.log('Product ID is required for delete');
//       return NextResponse.json(
//         { error: 'Product ID is required' },
//         { status: 400 }
//       );
//     }

//     // Check if product exists
//     const existingProduct = await query<any[]>(`
//       SELECT id, title FROM products WHERE id = ?
//     `, [id]);

//     if (existingProduct.length === 0) {
//       console.log('Product not found for delete:', id);
//       return NextResponse.json(
//         { error: 'Product not found' },
//         { status: 404 }
//       );
//     }

//     console.log('Deleting product:', existingProduct[0].title);

//     // Delete product
//     await query<any>(`
//       DELETE FROM products WHERE id = ?
//     `, [id]);

//     console.log('Product deleted successfully:', id);

//     return NextResponse.json(
//       { message: 'Product deleted successfully' },
//       { status: 200 }
//     );

//   } catch (error: any) {
//     console.error('=== ERROR DELETING PRODUCT ===');
//     console.error('Error message:', error.message);
//     console.error('Error stack:', error.stack);
    
//     // Check for foreign key constraint error
//     if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === '23000') {
//       console.log('Foreign key constraint error - product is referenced in orders');
//       return NextResponse.json(
//         { 
//           error: 'Cannot delete product. It is referenced in orders.',
//           details: process.env.NODE_ENV === 'development' ? error.message : undefined 
//         },
//         { status: 400 }
//       );
//     }
    
//     if (error.code) {
//       console.error('Error code:', error.code);
//     }
    
//     if (error.sqlMessage) {
//       console.error('SQL Error:', error.sqlMessage);
//       return NextResponse.json(
//         { 
//           error: 'Database error',
//           details: process.env.NODE_ENV === 'development' ? error.sqlMessage : undefined 
//         },
//         { status: 500 }
//       );
//     }

//     return NextResponse.json(
//       { 
//         error: 'Internal server error',
//         details: process.env.NODE_ENV === 'development' ? error.message : undefined 
//       },
//       { status: 500 }
//     );
//   }
// }