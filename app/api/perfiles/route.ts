import { NextResponse } from "next/server";
import { accountService } from "@/services/accountServices";

// ¡La línea mágica para que no se congele la caché en producción/red!
export const dynamic = 'force-dynamic';

// GET: Para recargar la tabla después de guardar
export async function GET() {
  const perfiles = await accountService.obtenerPerfiles();
  return NextResponse.json(perfiles);
}

// POST: Para recibir los datos del formulario y guardarlos
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Usamos el servicio que ya tienes en accountServices.ts
    await accountService.crearPerfil(body);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}