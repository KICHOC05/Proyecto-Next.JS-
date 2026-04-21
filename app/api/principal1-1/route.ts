import { NextResponse } from "next/server";
import { peliculasService } from "@/services/peliculasServices";

// Evitamos que Next.js congele esta ruta
export const dynamic = 'force-dynamic';

// GET: Para recargar la tabla después de guardar o eliminar
export async function GET() {
  try {
    const peliculas = await peliculasService.obtenerTodas();
    return NextResponse.json(peliculas);
  } catch (error: any) {
    return NextResponse.json({ error: "Error al cargar películas" }, { status: 500 });
  }
}

// POST: Para insertar o actualizar
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validaciones básicas de negocio
    if (!body.titulo || body.titulo.trim() === "") {
      return NextResponse.json({ success: false, error: "El título es obligatorio." }, { status: 400 });
    }

    await peliculasService.upsert(body);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE: Para borrar registros pasando el ID en la URL (?id=X)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "ID no proporcionado" }, { status: 400 });
    }

    await peliculasService.eliminar(Number(id));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "No se puede eliminar la película. Puede que tenga funciones programadas." }, { status: 500 });
  }
}