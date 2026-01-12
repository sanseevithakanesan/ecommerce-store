
import { NextResponse,NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';



export async function POST(request: NextRequest){
    
    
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

    console.log('body',body)

    const categoryId = body?.category_id;
    const description = body?.description;
    const discount_price = body?.discount_price;
    const image_url = body?.image_url;
    const isActive = body?.is_active;
    const is_featured = body?.is_featured;
    const price = body?.price;
    const sku = body?.sku;
    const stock = body?.stock;
    const title = body?.title;
 

   await query<any[]>(`
    INSERT INTO products (
      category_id,
      description,
      discount,
      images,
      is_active,
      is_featured,
      cost_price,
      sku,
      stock,
      title
    )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?,?)
    `, [
      categoryId,
      description,
      discount_price,
      image_url,
      isActive,
      is_featured,
      price,       
      sku,
      stock,
      title
  ]);

  return NextResponse.json({message:'User created successfully'});

}













