import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const categories = await query<any[]>(`
     SELECT c.*, 
        COUNT(p.id) as product_count,
        (SELECT name FROM categories WHERE id = c.parent_id) as parent_name
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id 
      GROUP BY c.id
    `);

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, parent_id } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    const result = await query<any>(
      `INSERT INTO categories (name, slug, description, parent_id) 
       VALUES (?, ?, ?, ?)`,
      [name, slug, description, parent_id]
    );

    return NextResponse.json(
      { 
        message: 'Category created successfully',
        categoryId: result.insertId 
      },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('Error creating category:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'Category with this slug already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }


    const body = await request.json();

    const name = body.name;
    const slug = body.slug;
    const description =  body.description;
    const parent_id = body.parent_id;
    const id = body.id;

    console.log('name',name)

    const updateParams = [
      name,
      slug,
      description,
      parent_id,
      id
    ]
    await query(
      `
        UPDATE categories
          SET
            name = ?,
            slug = ?,
            description = ?,
            parent_id = ?
          WHERE id = ?

      `,updateParams
    )
    return NextResponse.json({
      message: 'Category updated successfully',
    });

  } catch (error: any) {
    console.error('Error updating category:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'Category with this slug already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}


export async function DELETE(
  request: NextRequest
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
   const body = await request.json();
   
   const id = body.id;

    // Check if category has products
    // const [products] = await query<any[]>(
    //   'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
    //   [id]
    // );

    // if (products[0].count > 0) {
    //   return NextResponse.json(
    //     { error: 'Cannot delete category with products. Remove products first.' },
    //     { status: 400 }
    //   );
    // }

    // // Check if category has sub-categories
    // const [subCategories] = await query<any[]>(
    //   'SELECT COUNT(*) as count FROM categories WHERE parent_id = ?',
    //   [id]
    // );

    // if (subCategories[0].count > 0) {
    //   return NextResponse.json(
    //     { error: 'Cannot delete category with sub-categories. Remove sub-categories first.' },
    //     { status: 400 }
    //   );
    // }

    await query('DELETE FROM categories WHERE id = ?', [id]);

    return NextResponse.json({
      message: 'Category deleted successfully',
    });

  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}