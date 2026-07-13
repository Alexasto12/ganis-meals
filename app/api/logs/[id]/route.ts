import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/auth";
import { exerciseLogs, mealLogs } from "@/lib/store";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = session.user.id;
  const { id } = await context.params;

  const url = new URL(req.url);
  const kind = url.searchParams.get("kind");
  if (kind !== "meal" && kind !== "exercise") {
    return NextResponse.json({ error: "Tipo no válido" }, { status: 400 });
  }

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(id);
  } catch {
    return NextResponse.json({ error: "Id no válido" }, { status: 400 });
  }

  // Filtra siempre por userId de la sesión: nunca confiar en el cliente.
  const collection = kind === "meal" ? mealLogs() : exerciseLogs();
  const result = await collection.deleteOne({ _id: objectId, userId });
  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
