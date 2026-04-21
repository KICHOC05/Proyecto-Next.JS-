import { NextResponse } from "next/server";
import { salasService } from "@/services/salasServices";

// Evitamos que Next.js congele esta ruta
export const dynamic = 'force-dynamic';

// GET: Para recargar la tabla después de guardar o eliminar
export async function GET() {
  try {
    const salas = await salasService.obtenerTodas();
    return NextResponse.json(salas);
  } catch (error: any) {
    console.error("Error en GET /api/salas:", error);
    return NextResponse.json(
      { error: "Error al cargar las salas" }, 
      { status: 500 }
    );
  }
}

// POST: Para insertar o actualizar
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validaciones básicas de negocio
    if (!body.nombre || body.nombre.trim() === "") {
      return NextResponse.json(
        { success: false, error: "El nombre de la sala es obligatorio." }, 
        { status: 400 }
      );
    }

    if (!body.capacidadAsientos || body.capacidadAsientos <= 0) {
      return NextResponse.json(
        { success: false, error: "La capacidad de asientos debe ser mayor a 0." }, 
        { status: 400 }
      );
    }

    if (body.capacidadAsientos > 500) {
      return NextResponse.json(
        { success: false, error: "La capacidad máxima permitida es de 500 asientos." }, 
        { status: 400 }
      );
    }

    // Llamar al servicio para guardar
    await salasService.upsert(body);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en POST /api/salas:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error al guardar la sala" }, 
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

    await salasService.eliminar(Number(id));
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en DELETE /api/salas:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "No se puede eliminar la sala. Puede que tenga funciones programadas asociadas." 
      }, 
      { status: 500 }
    );
  }
}