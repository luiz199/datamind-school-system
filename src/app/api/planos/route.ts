import { NextResponse } from "next/server";
import getClient from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";

const allowedFields = ["professorId", "professorNome", "materia", "serie", "turma", "data", "tema", "objetivos", "conteudo", "metodologia", "recursos", "avaliacao", "observacoes", "arquivoBase64", "arquivoNome", "arquivoTipo", "status", "protocolo", "nota", "comentario"];

function sanitize(body: any) {
  const clean: any = {};
  for (const key of allowedFields) {
    if (body[key] !== undefined) clean[key] = body[key];
  }
  return clean;
}

export async function GET(req: Request) {
  try {
    await requireRole(req, ["professor", "coordenador", "admin"]);
    const db = (await getClient()).db("eduplan");
    const { searchParams } = new URL(req.url);
    const filter: any = {};
    const professorId = searchParams.get("professorId");
    const status = searchParams.get("status");
    if (professorId) filter.professorId = professorId;
    if (status) filter.status = status;
    const planos = await db.collection("planos").find(filter).sort({ createdAt: -1 }).toArray();
    return NextResponse.json(planos.map((p: any) => ({ ...p, id: p._id.toString(), _id: undefined })));
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: e.message === "Não autorizado" || e.message === "Sessão inválida" ? 401 : e.message === "Permissão negada" ? 403 : 500 }); }
}

export async function POST(req: Request) {
  try {
    const user = await requireRole(req, ["professor", "coordenador"]);
    const body = await req.json();
    const data = sanitize(body);
    // o professor só envia plano em nome próprio
    if (user.tipo === "professor") { data.professorId = user.id; data.professorNome = user.nome; }
    if (!data.tema || !data.professorId) return NextResponse.json({ error: "Campos obrigatórios" }, { status: 400 });
    const db = (await getClient()).db("eduplan");
    data.createdAt = new Date();
    data.updatedAt = new Date();
    const result = await db.collection("planos").insertOne(data);
    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: e.message === "Não autorizado" || e.message === "Sessão inválida" ? 401 : e.message === "Permissão negada" ? 403 : 500 }); }
}
