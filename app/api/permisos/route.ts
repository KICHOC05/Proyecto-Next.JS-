import { NextResponse } from "next/server";
// Asegúrate de importar tu servicio real de permisos
import { permisosService } from "@/services/permisosServices"; 

export const dynamic = 'force-dynamic';

// GET: Recibe el ID del perfil por la URL y devuelve su matriz
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idPerfil = searchParams.get("idPerfil");

  if (!idPerfil) {
    return NextResponse.json({ error: "Falta el ID del perfil" }, { status: 400 });
  }

  try {
    const matriz = await permisosService.obtenerMatrizPermisos(Number(idPerfil));
    return NextResponse.json(matriz);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al obtener permisos" }, { status: 500 });
  }
}

// POST: Recibe el arreglo completo de la matriz y lo guarda
export async function POST(request: Request) {
  try {
    const matriz = await request.json();
    
await permisosService.guardarPermisos(matriz);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}