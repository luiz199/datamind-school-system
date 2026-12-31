// Cria o administrador ou troca a senha dele.
// Uso: MONGODB_URI="..." ADMIN_EMAIL="voce@escola.com" ADMIN_NOME="Seu nome" ADMIN_SENHA="..." node scripts/criar-admin.mjs
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_NOME = "Administrador", ADMIN_SENHA } = process.env;
if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_SENHA) { console.error("Informe MONGODB_URI, ADMIN_EMAIL e ADMIN_SENHA."); process.exit(1); }
if (ADMIN_SENHA.length < 10) { console.error("Use uma senha com pelo menos 10 caracteres."); process.exit(1); }

const client = await MongoClient.connect(MONGODB_URI);
const db = client.db("eduplan");
await db.collection("users").updateOne(
  { email: ADMIN_EMAIL },
  {
    $set: { password: await bcrypt.hash(ADMIN_SENHA, 10), tipo: "admin", senhaPropria: true },
    $setOnInsert: { nome: ADMIN_NOME, foto: "", pontuacao: 0, nivel: 1, createdAt: new Date() },
  },
  { upsert: true },
);
const user = await db.collection("users").findOne({ email: ADMIN_EMAIL });
// encerra as sessões abertas dessa conta
await db.collection("sessions").deleteMany({ userId: user._id.toString() });
console.log(`Pronto: ${ADMIN_EMAIL} é administrador.`);
await client.close();
