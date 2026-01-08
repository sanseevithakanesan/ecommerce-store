import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';
import { number } from 'zod';



export async function GET(request:NextRequest){
  try{
     const session = await getServerSession(authOptions);
     if(!session){
      return NextResponse.json(
        {
          error :"Unauthorized - No session"
        },
        {
          status:401
        }
      )
     }

     if(session.user.role !== 'ADMIN'){
       return NextResponse.json(
        { error: 'Unauthorized - Not admin' },
        { status: 401 }
      );
     }

    const orders = await query<any[]>(`
      SELECT o.*, u.name, u.email, u.avatar
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC
    `);

    
    const allItems = await query<any[]>(`
      SELECT * FROM order_items 
      ORDER BY order_id
    `);

    const itemsByOrderId: { [key: number]: any[] } = {};
    allItems.forEach(item=>{
      if(!itemsByOrderId[item.order_id]){
        itemsByOrderId[item.order_id] = [];
      }
      itemsByOrderId[item.order_id].push(item)
    })
 
    const orderWithItems = orders.map(order=>({
      ...order,
      items:itemsByOrderId[order.id]||[]
    }))

    return NextResponse.json({
      orders:orderWithItems
    })
 
  }catch(error:any){

  }
}


export  async function POST(req:any,res:any){

    const { type } = await req.json(); 
     if (type === 'getDashboardData') {
      const totalSales =  await query <any []>(`
        SELECT SUM(price - discount) AS totalsales 
        From products
      `)

      const totalOrders =  await query <any []>(`
        SELECT COUNT(*) AS totalOrders
        FROM orders
      `)
      const totalProducts =   await query <any []>(`
        SELECT COUNT(*) AS totalProducts
        FROM products
      `)

      const totalUsers =  await query <any []>(`
        SELECT COUNT(*) AS totalUser
        FROM users
      `)

      const lowStockCount = await query <any []>(`
        SELECT COUNT(*) AS low_stock_alert
        FROM products
        WHERE stock<low_stock_alert
      `)
      return new Response(JSON.stringify({
        totalSales: totalSales,
        totalOrders: totalOrders,
        totalProducts: totalProducts,
        totalUsers: totalUsers,
        lowStockCount: lowStockCount,
      }),{
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    if(type === 'getSalesByCategoryData'){
      const getSalesByCatrgory = await query <any []>(
        `
        SELECT 
          c.id AS category_id,
          c.name AS category_name,
          SUM(o.total) AS salesByCategory
        FROM categories c
        LEFT JOIN products p ON p.category_id = c.id
        LEFT JOIN order_items oi ON oi.product_id = p.id
        LEFT JOIN orders o ON o.id = oi.order_id
        GROUP BY c.id, c.name
        `
      )
      return new Response(JSON.stringify
        ({
          salesCategory :getSalesByCatrgory
        })
      )
    }

    if(type === 'getRevenue'){
      const revenue = await query <any []>(
        ` 
          SELECT MONTHNAME(created_at) AS month,
          SUM(total)  AS revenue
          FROM orders
          GROUP BY MONTH(created_at)
          ORDER BY MONTH(created_at)
        `
      )
      return new Response(JSON.stringify(
        {
          revenueByMonth:revenue
        }
      ))
    }
}
