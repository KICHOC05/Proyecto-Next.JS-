import { NextResponse } from "next/server";
import { funcionesService } from "@/services/funcionesServices";
import { db } from "@/lib/db";

// Evitamos que Next.js congele esta ruta
export const dynamic = 'force-dynamic';

// GET: Para recargar las funciones después de guardar o eliminar
export async function GET() {
  try {
    const funciones = await funcionesService.obtenerTodas();
    return NextResponse.json(funciones);
  } catch (error: any) {
    console.error("Error en GET /api/funciones:", error);
    return NextResponse.json(
      { error: "Error al cargar las funciones" }, 
      { status: 500 }
    );
  }
}

// POST: Para insertar o actualizar
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validaciones básicas de negocio
    if (!body.idPelicula || body.idPelicula === 0) {
      return NextResponse.json(
        { success: false, error: "Debes seleccionar una película." }, 
        { status: 400 }
      );
    }

    if (!body.idSala || body.idSala === 0) {
      return NextResponse.json(
        { success: false, error: "Debes seleccionar una sala." }, 
        { status: 400 }
      );
    }

    if (!body.fechaHora || body.fechaHora === "") {
      return NextResponse.json(
        { success: false, error: "Debes seleccionar fecha y hora de la función." }, 
        { status: 400 }
      );
    }

    if (!body.precioBoleto || body.precioBoleto <= 0) {
      return NextResponse.json(
        { success: false, error: "El precio del boleto debe ser mayor a 0." }, 
        { status: 400 }
      );
    }

    if (body.precioBoleto > 500) {
      return NextResponse.json(
        { success: false, error: "El precio máximo permitido es de $500." }, 
        { status: 400 }
      );
    }

    // Validar que no exista una función en la misma sala y horario (excluyendo el registro actual)
    let query = `
      SELECT COUNT(*) as total FROM funciones 
      WHERE idSala = ? AND fechaHora = ? 
    `;
    let params = [body.idSala, body.fechaHora];
    
    if (body.id && body.id !== 0) {
      query += ` AND id != ?`;
      params.push(body.id);
    }
    
    const [conflictRows]: any = await db.query(query, params);
    
    if (conflictRows[0].total > 0) {
      return NextResponse.json(
        { success: false, error: "Ya existe una función programada en esta sala para ese horario." }, 
        { status: 400 }
      );
    }

    // Llamar al servicio para guardar
    await funcionesService.upsert(body);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en POST /api/funciones:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error al guardar la función" }, 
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

    // Verificar si la función tiene boletos vendidos asociados
    const [ventasRows]: any = await db.query(
      'SELECT COUNT(*) as total FROM ventas WHERE idFuncion = ?',
      [id]
    );
    
    if (ventasRows[0].total > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: "No se puede eliminar la función porque ya tiene boletos vendidos." 
        }, 
        { status: 400 }
      );
    }

    await funcionesService.eliminar(Number(id));
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en DELETE /api/funciones:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || "Error al eliminar la función" 
      }, 
      { status: 500 }
    );
  }
}