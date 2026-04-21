import { NextResponse } from "next/server";
import { directoresService } from "@/services/directoresServices";
import { db } from "@/lib/db";

// Evitamos que Next.js congele esta ruta
export const dynamic = 'force-dynamic';

// GET: Para recargar la tabla después de guardar o eliminar
export async function GET() {
  try {
    const directores = await directoresService.obtenerTodos();
    return NextResponse.json(directores);
  } catch (error: any) {
    console.error("Error en GET /api/directores:", error);
    return NextResponse.json(
      { error: "Error al cargar los directores" }, 
      { status: 500 }
    );
  }
}

// POST: Para insertar o actualizar
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validaciones básicas de negocio
    if (!body.nombreCompleto || body.nombreCompleto.trim() === "") {
      return NextResponse.json(
        { success: false, error: "El nombre del director es obligatorio." }, 
        { status: 400 }
      );
    }

    if (body.nombreCompleto.length < 3) {
      return NextResponse.json(
        { success: false, error: "El nombre debe tener al menos 3 caracteres." }, 
        { status: 400 }
      );
    }

    if (body.nombreCompleto.length > 100) {
      return NextResponse.json(
        { success: false, error: "El nombre no puede exceder los 100 caracteres." }, 
        { status: 400 }
      );
    }

    if (body.nacionalidad && body.nacionalidad.length > 50) {
      return NextResponse.json(
        { success: false, error: "La nacionalidad no puede exceder los 50 caracteres." }, 
        { status: 400 }
      );
    }

    // Verificar si ya existe un director con el mismo nombre
    let query = `
      SELECT COUNT(*) as total FROM Directores 
      WHERE NombreCompleto = ? 
    `;
    let params = [body.nombreCompleto];
    
    if (body.id && body.id !== 0) {
      query += ` AND Id != ?`;
      params.push(body.id);
    }
    
    const [existingRows]: any = await db.query(query, params);
    
    if (existingRows[0].total > 0) {
      return NextResponse.json(
        { success: false, error: "Ya existe un director con este nombre." }, 
        { status: 400 }
      );
    }

    // Llamar al servicio para guardar
    await directoresService.upsert(body);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en POST /api/directores:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error al guardar el director" }, 
      { status: 500 }
    );
  }
}

// DELETE: Para borrar registros pasando el ID en la URL (?id=X)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID no proporcionado" }, 
        { status: 400 }
      );
    }

    // Verificar si el director tiene películas asociadas
    const [peliculasRows]: any = await db.query(
      'SELECT COUNT(*) as total FROM Peliculas WHERE IdDirector = ?',
      [id]
    );
    
    if (peliculasRows[0].total > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `No se puede eliminar el director porque tiene ${peliculasRows[0].total} película(s) asociada(s).` 
        }, 
        { status: 400 }
      );
    }

    await directoresService.eliminar(Number(id));
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en DELETE /api/directores:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || "Error al eliminar el director" 
      }, 
      { status: 500 }
    );
  }
}