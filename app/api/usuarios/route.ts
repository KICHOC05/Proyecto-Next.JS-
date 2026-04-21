import { NextResponse } from "next/server";
import { accountService } from "@/services/accountServices";

// Evitamos que Next.js congele esta ruta
export const dynamic = 'force-dynamic';

export async function GET() {
  const usuarios = await accountService.obtenerUsuarios();
  return NextResponse.json(usuarios);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // accountService.upsertUsuario ya traduce automáticamente 
    // el idEstadoUsuario (booleano) a 1 o 0 para la BD.
    await accountService.upsertUsuario(body);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}