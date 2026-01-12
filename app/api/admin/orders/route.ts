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

      
    // const orders = await query<any[]>(`
    //     SELECT 
    //       -- ORDER
    //       o.id AS order_id,
    //       o.order_number AS order_number,
    //       o.total AS order_total,
    //       o.status AS order_status,
    //       o.payment_status AS order_payment_status,
    //       o.payment_method AS order_payment_method,
    //       o.discount AS order_discount,
    //       o.created_at AS order_created_at,

    //       -- USER
    //       u.name AS user_name,
    //       u.email AS user_email,
    //       u.avatar AS user_avatar,

    //       -- ORDER ITEMS
    //       oii.id AS item_id,
    //       oii.product_id AS item_product_id,
    //       oii.product_title AS item_product_title,
    //       oii.quantity AS item_quantity,
    //       oii.price AS item_price,
    //       oii.discount AS item_discount,
    //       oii.subtotal AS item_subtotal,
    //       oii.product_image AS item_product_image,

    //       -- ADDRESS
    //       a.full_name AS address_full_name,
    //       a.phone AS address_phone,
    //       a.address_line1 AS address_line1,
    //       a.address_line2 AS address_line2,
    //       a.city AS address_city,
    //       a.state AS address_state,
    //       a.postal_code AS address_postal_code,
    //       a.country AS address_country

    //     FROM orders o
    //     LEFT JOIN users u ON u.id = o.user_id
    //     LEFT JOIN order_items oii ON oii.order_id = o.id
    //     LEFT JOIN addresses a ON o.shipping_address_id = a.id
    //     ORDER BY o.created_at DESC;
    // `);

    
    // const allItems = await query<any[]>(`
    //   SELECT * FROM order_items 
    //   ORDER BY order_id
    // `);

    // const itemsByOrderId: { [key: number]: any[] } = {};
    // allItems.forEach(item=>{
    //   if(!itemsByOrderId[item.order_id]){
    //     itemsByOrderId[item.order_id] = [];
    //   }
    //   itemsByOrderId[item.order_id].push(item)
    // })
 
    // const orderWithItems = orders.map(order=>({
    //   ...order,
    //   items:itemsByOrderId[order.id]||[]
    // }))

    // return NextResponse.json({
    //   orders:orderWithItems
    // })

    const rows = await query<any[]>(`
      SELECT 
        o.id AS order_id,
        o.order_number,
        o.total AS order_total,
        o.status AS order_status,
        o.created_at AS order_created_at,
        o.payment_status AS order_payment_status,
        o.payment_method AS order_payment_method,
        u.name AS user_name,
        u.email AS user_email,

        oii.id AS item_id,
        oii.product_title AS item_product_title,
        oii.quantity AS item_quantity,
        oii.subtotal AS item_subtotal,
        oii.product_image AS item_image,
        oii.price AS item_price,

        a.full_name AS address_full_name,
        a.phone AS address_phone,
        a.address_line1 AS address_line1,
        a.address_line2 AS address_line2,
        a.city AS address_city,
        a.state AS address_state,
        a.postal_code AS address_postal_code,
        a.country AS address_country

        FROM orders o
        LEFT JOIN users u ON u.id = o.user_id
        LEFT JOIN addresses a ON o.shipping_address_id = a.id
        LEFT JOIN order_items oii ON oii.order_id = o.id
        ORDER BY o.created_at DESC
    `);

      const ordersMap: any = {};

      rows.forEach(row => {
        if (!ordersMap[row.order_id]) {
          ordersMap[row.order_id] = {
            order_id: row.order_id,
            order_number: row.order_number,
            order_total: row.order_total,
            order_status: row.order_status,
            order_created_at: row.order_created_at,
            order_payment_status:row.payment_status,
            order_payment_method:row.payment_method,
      

            address:{
              addressLine1: row.address_line1,
              addressLine2:row.address_line2,
              city:row.address_city,
              state:row.address_state,
              postal_code:row.address_postal_code,
              country:row.address_country,
            },
            user: {
              name: row.user_name,
              email: row.user_email,
            },

            items: []
          };
        }

       
        if (row.item_id) {
          ordersMap[row.order_id].items.push({
            id: row.item_id,
            title: row.item_product_title,
            quantity: row.item_quantity,
            subtotal: row.item_subtotal,
            image:row.item_image,
            price:row.item_price
          });
        }
      });

      const orderWithItems = Object.values(ordersMap);

      return NextResponse.json({
        orders: orderWithItems
      });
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
