import getClient from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export interface AuthUser {
  id: string;
  nome: string;
  email: string;
  tipo: "professor" | "coordenador" | "admin";
}

/** contas de demonstração antigas: a senha delas já foi pública, então só valem depois de receber uma senha própria */
const DEMO = ["admin@eduplan.com", "coordenador@eduplan.com", "professor@eduplan.com"];
export const contaBloqueada = (user: any) => DEMO.includes(user.email) && !user.senhaPropria;

export async function requireAuth(req: Request): Promise<AuthUser> {
  const auth = req.headers.get("authorization");
  if (!auth || !auth.startsWith("Bearer ")) throw new Error("Não autorizado");
  const token = auth.replace("Bearer ", "");
  const db = (await getClient()).db("eduplan");
  const session = await db.collection("sessions").findOne({ token });
  if (!session) throw new Error("Sessão inválida");
  const user = await db.collection("users").findOne({ _id: new ObjectId(session.userId) });
  if (!user) throw new Error("Usuário não encontrado");
  if (contaBloqueada(user)) throw new Error("Sessão inválida");
  return { id: user._id.toString(), nome: user.nome, email: user.email, tipo: user.tipo };
}

export async function requireRole(req: Request, roles: string[]): Promise<AuthUser> {
  const user = await requireAuth(req);
  if (!roles.includes(user.tipo)) throw new Error("Permissão negada");
  return user;
}
