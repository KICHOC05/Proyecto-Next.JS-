import { NextResponse } from "next/server";
import { moduloService } from "@/services/moduloServices";

// ESTA ES LA LÍNEA MÁGICA: Obliga a la API a ejecutarse en tiempo real
export const dynamic = 'force-dynamic'; 

export async function GET() {
  const modulos = await moduloService.obtenerModulos();
  return NextResponse.json(modulos);
}

// Handler para guardar módulos (POST)
export async function POST(request: Request) {
  const body = await request.json();
  await moduloService.upsertModulo(body);
  return NextResponse.json({ success: true });
}