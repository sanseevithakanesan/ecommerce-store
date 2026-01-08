import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';


//http://localhost:3000/uploads/logos/1767711440344-pexels-rdne-6724383.jpg
export async function POST(req: Request) {
  const formData = await req.formData();

  const file = formData.get('logo') as File;
  const name = formData.get('name') as string;

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
  }

  // Convert file to buffer
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Create uploads folder
  const uploadDir = path.join(process.cwd(), 'public/uploads/logos');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // Generate filename
  const fileName = `${Date.now()}-${file.name}`;
  const filePath = path.join(uploadDir, fileName);

  
  fs.writeFileSync(filePath, buffer);

  const logoUrl = `http://localhost:3000/uploads/logos/${fileName}`;

  return NextResponse.json({
    name,
    logoUrl,
  });
}
