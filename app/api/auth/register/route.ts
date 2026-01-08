import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const name = formData.get('name')?.toString();
    const email = formData.get('email')?.toString();
    const password = formData.get('password')?.toString();
    const phone = formData.get('phone')?.toString() || null;
    const role = formData.get('role')?.toString() || 'USER';
    const address = formData.get('address')?.toString() || null;
    const is_active = formData.get('is_active') === 'true';

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // 🔍 Check email exists
    const existingUser = await query<any[]>(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      );
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 🖼️ Avatar upload (placeholder)
    const avatarFile = formData.get('avatar') as File | null;
    let avatarUrl: string | null = null;

    // 👉 Later: Cloudinary / S3 upload here

    // 💾 Insert user
    await query(
      `
      INSERT INTO users
        (name, email, password, role, phone, avatar, address, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        name,
        email,
        hashedPassword,
        role,
        phone,
        avatarUrl,
        address,
        is_active ? 1 : 0,
      ]
    );

    return NextResponse.json(
      { message: 'User registered successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    );
  }
}
