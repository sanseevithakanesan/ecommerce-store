import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request:NextRequest) {
  try{
    const body = await request.json();
    const orderId = body.orderData.orderId;
    const userId = body.orderData.userId;
    const fullname =  body.orderData.shippingAddress.fullName
    const phone =   body.orderData.shippingAddress.phone;
    const addressLine_1 =  body.orderData.shippingAddress.addressLine1;
    const addressLine_2 =  body.orderData.shippingAddress.addressLine2;
    const city = body.orderData.shippingAddress.city;
    const state = body.orderData.shippingAddress.state;
    const postalCode = body.orderData.shippingAddress.postalCode;
    const country = body.orderData.shippingAddress.country;


    console.log("postalCode",postalCode)
    console.log("body",body)

    const shippingMethod = body.orderData.shippingMethod;
    const paymentMethod = body.orderData.paymentMethod;
    const items = body.orderData.items;
    const subtotal = body.orderData.totals.subtotal;
    const discount =  body.orderData.totals.discount;
    const tax = body.orderData.totals.tax;
    const shipping = body.orderData.totals.shipping;
    const total =  body.orderData.totals.total;

    const addressResult: any = await query(
      `INSERT INTO addresses 
      (user_id,full_name,phone,address_line1,address_line2,city,state,postal_code,country)
      VALUES(?,?,?,?,?,?,?,?,?)`,
      [userId,fullname,phone,addressLine_1,addressLine_2,city,state,postalCode,country]
    );

    const addressId = addressResult.insertId;

    const orderResult: any = await query(
      `INSERT INTO orders(user_id,order_number,payment_method,subtotal,tax,discount,total,shipping_address_id,shipping_method,shipping)
      VALUES(?,?,?,?,?,?,?,?,?,?)
      `,[userId,orderId,paymentMethod,subtotal,tax,discount,total,addressId,shippingMethod,shipping]
    )
    const lastOrder = orderResult.insertId; 

   for(const i of items){
       await query(
      `INSERT INTO order_items (order_id,product_id,product_title,product_image,quantity,price,discount)
       VALUES(?,?,?,?,?,?,?)
      `,[lastOrder,i.productId,i.title,i.image,i.quantity,i.price,i.discount]
    );
   }




    console.log('chechkoutbody',body)
    return NextResponse.json({
      message: 'Stock insert successfully',
    });
  }catch{

  }
}