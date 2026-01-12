import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import { query } from '@/lib/db';

export async function GET(request:NextRequest){
  try{

    const result = await query(
      `
      SELECT p.title,p.id,p.price,p.discount,p.images,p.rating,c.name
      FROM products  p
      LEFT JOIN categories c
      ON  c.id = p.category_id
      `
    );

    return NextResponse.json(result);

  }catch(error){

  }
}