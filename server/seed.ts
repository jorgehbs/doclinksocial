import { db } from "./db";
import { posts, likes, comments, pollVotes, type AuthorData } from "@shared/schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Médicos autores
  const drAna: AuthorData = {
    externalId: "medhub-001",
    name: "Dra. Ana Carolina Silva",
    specialty: "Pediatria",
    crm: "234567-RJ",
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150&h=150"
  };

  const drCarlos: AuthorData = {
    externalId: "medhub-002",
    name: "Dr. Carlos Eduardo Mendoza",
    specialty: "Cardiologia",
    crm: "145678-SP",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150&h=150"
  };

  const drJorge: AuthorData = {
    externalId: "medhub-003",
    name: "Dr. Jorge Henrique Sousa",
    specialty: "Cirurgia Geral",
    crm: "150754-SP",
    avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=150&h=150"
  };

  const draMaria: AuthorData = {
    externalId: "medhub-004",
    name: "Dra. Maria Fernanda Costa",
    specialty: "Dermatologia",
    crm: "189234-MG",
    avatar: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=150&h=150"
  };

  const drRoberto: AuthorData = {
    externalId: "medhub-005",
    name: "Dr. Roberto Almeida",
    specialty: "Neurologia",
    crm: "167890-RS",
    avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150&h=150"
  };

  const drLuciana: AuthorData = {
    externalId: "medhub-006",
    name: "Dra. Luciana Pereira",
    specialty: "Endocrinologia",
    crm: "198765-PR",
    avatar: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&q=80&w=150&h=150"
  };

  // ===== POST DE TEXTO - Caso clínico =====
  const [textPost1] = await db.insert(posts).values({
    externalUserId: drCarlos.externalId,
    authorData: drCarlos,
    type: "text",
    content: "Caso interessante hoje: Paciente masculino, 58 anos, HAS de longa data, chegou com dor torácica atípica. ECG normal, troponina negativa. Optamos por estratificação com angiotomografia que revelou estenose de 70% em DA proximal. Encaminhado para cateterismo. Lembrete: nem toda dor torácica com ECG normal é benigna!",
    tags: ["cardiologia", "caso-clinico", "emergencia"]
  }).returning();

  await db.insert(likes).values([
    { externalUserId: drAna.externalId, authorData: drAna, postId: textPost1.id },
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: textPost1.id },
    { externalUserId: drRoberto.externalId, authorData: drRoberto, postId: textPost1.id }
  ]);

  await db.insert(comments).values([
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: textPost1.id, content: "Excelente conduta! A angioTC tem mudado muito nossa abordagem diagnóstica." },
    { externalUserId: drRoberto.externalId, authorData: drRoberto, postId: textPost1.id, content: "Concordo. O score de cálcio também pode ser útil nesses casos." }
  ]);

  console.log("✅ Post de texto (caso clínico cardiologia)");

  // ===== ENQUETE - Conduta médica =====
  const [pollPost1] = await db.insert(posts).values({
    externalUserId: drAna.externalId,
    authorData: drAna,
    type: "poll",
    content: "Lactente de 4 meses com febre de 38.5°C há 2 horas, sem outros sintomas. Qual sua primeira conduta?",
    contentPayload: {
      options: [
        { id: "opt1", text: "Paracetamol e observação domiciliar" },
        { id: "opt2", text: "Dipirona e reavaliação em 24h" },
        { id: "opt3", text: "Medidas físicas primeiro, sem antitérmico" },
        { id: "opt4", text: "Coleta de exames (hemograma, PCR, urina)" }
      ]
    },
    tags: ["pediatria", "febre", "conduta"]
  }).returning();

  await db.insert(pollVotes).values([
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: pollPost1.id, optionId: "opt4" },
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: pollPost1.id, optionId: "opt4" },
    { externalUserId: draMaria.externalId, authorData: draMaria, postId: pollPost1.id, optionId: "opt1" },
    { externalUserId: drRoberto.externalId, authorData: drRoberto, postId: pollPost1.id, optionId: "opt4" },
    { externalUserId: drLuciana.externalId, authorData: drLuciana, postId: pollPost1.id, optionId: "opt3" }
  ]);

  await db.insert(comments).values([
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: pollPost1.id, content: "Em lactentes < 3 meses, sempre investigar. Entre 3-6 meses, depende do estado geral." }
  ]);

  console.log("✅ Enquete (conduta pediátrica)");

  // ===== ARTIGO - PDF científico =====
  const [articlePost1] = await db.insert(posts).values({
    externalUserId: drLuciana.externalId,
    authorData: drLuciana,
    type: "article",
    content: "Compartilhando as novas diretrizes da ADA 2024 para manejo de Diabetes Tipo 2. Principais mudanças: início mais precoce de agonistas GLP-1 e maior ênfase em proteção cardiorrenal.",
    contentPayload: {
      title: "Standards of Care in Diabetes - ADA 2024",
      pdfUrl: "https://diabetesjournals.org/care/article/47/Supplement_1/S1/153949/Standards-of-Care-in-Diabetes-2024"
    },
    tags: ["endocrinologia", "diabetes", "diretrizes"]
  }).returning();

  await db.insert(likes).values([
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: articlePost1.id },
    { externalUserId: draMaria.externalId, authorData: draMaria, postId: articlePost1.id },
    { externalUserId: drAna.externalId, authorData: drAna, postId: articlePost1.id },
    { externalUserId: drRoberto.externalId, authorData: drRoberto, postId: articlePost1.id }
  ]);

  await db.insert(comments).values([
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: articlePost1.id, content: "Obrigado por compartilhar! A mudança na abordagem cardiorrenal é muito significativa." },
    { externalUserId: draMaria.externalId, authorData: draMaria, postId: articlePost1.id, content: "Essas diretrizes impactam muito o acompanhamento de pacientes com síndrome metabólica." }
  ]);

  console.log("✅ Artigo (diretrizes diabetes)");

  // ===== POST COM IMAGEM - Caso dermatológico =====
  const [imagePost1] = await db.insert(posts).values({
    externalUserId: draMaria.externalId,
    authorData: draMaria,
    type: "image",
    content: "Caso desafiador: Paciente feminina, 32 anos, apresentando lesão eritematosa anular em dorso há 3 semanas, com bordas elevadas e centro mais claro. Sem prurido significativo. Qual seu diagnóstico diferencial?",
    contentPayload: {
      imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800"
    },
    tags: ["dermatologia", "caso-clinico", "diagnóstico"]
  }).returning();

  await db.insert(likes).values([
    { externalUserId: drAna.externalId, authorData: drAna, postId: imagePost1.id },
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: imagePost1.id }
  ]);

  await db.insert(comments).values([
    { externalUserId: drAna.externalId, authorData: drAna, postId: imagePost1.id, content: "Parece tinea corporis. Já realizou exame micológico direto?" },
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: imagePost1.id, content: "Também penso em granuloma anular como diferencial." }
  ]);

  console.log("✅ Post com imagem (caso dermatologia)");

  // ===== ENQUETE - Neurologia =====
  const [pollPost2] = await db.insert(posts).values({
    externalUserId: drRoberto.externalId,
    authorData: drRoberto,
    type: "poll",
    content: "Paciente com enxaqueca crônica (>15 dias/mês). Qual medicamento profilático você considera primeira linha?",
    contentPayload: {
      options: [
        { id: "opt1", text: "Topiramato" },
        { id: "opt2", text: "Propranolol" },
        { id: "opt3", text: "Amitriptilina" },
        { id: "opt4", text: "Anticorpos anti-CGRP (Erenumab)" }
      ]
    },
    tags: ["neurologia", "cefaleia", "tratamento"]
  }).returning();

  await db.insert(pollVotes).values([
    { externalUserId: drAna.externalId, authorData: drAna, postId: pollPost2.id, optionId: "opt3" },
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: pollPost2.id, optionId: "opt2" },
    { externalUserId: draMaria.externalId, authorData: draMaria, postId: pollPost2.id, optionId: "opt1" },
    { externalUserId: drLuciana.externalId, authorData: drLuciana, postId: pollPost2.id, optionId: "opt4" }
  ]);

  console.log("✅ Enquete (profilaxia enxaqueca)");

  // ===== POST DE TEXTO - Cirurgia =====
  const [textPost2] = await db.insert(posts).values({
    externalUserId: drJorge.externalId,
    authorData: drJorge,
    type: "text",
    content: "Realizamos hoje nossa primeira colecistectomia por porta única (SILS) no serviço. Tempo cirúrgico de 45 minutos, sem intercorrências. Paciente com alta em 6 horas. A curva de aprendizado é real, mas os resultados estéticos são impressionantes. Alguém mais tem experiência com essa técnica?",
    tags: ["cirurgia", "laparoscopia", "tecnica"]
  }).returning();

  await db.insert(likes).values([
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: textPost2.id },
    { externalUserId: draMaria.externalId, authorData: draMaria, postId: textPost2.id },
    { externalUserId: drRoberto.externalId, authorData: drRoberto, postId: textPost2.id },
    { externalUserId: drLuciana.externalId, authorData: drLuciana, postId: textPost2.id },
    { externalUserId: drAna.externalId, authorData: drAna, postId: textPost2.id }
  ]);

  await db.insert(comments).values([
    { externalUserId: drCarlos.externalId, authorData: drCarlos, postId: textPost2.id, content: "Parabéns! Qual dispositivo de acesso vocês utilizaram?" },
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: textPost2.id, content: "Usamos o SILS Port da Covidien. Funciona muito bem." }
  ]);

  console.log("✅ Post de texto (cirurgia SILS)");

  // ===== ARTIGO - Cardiologia =====
  const [articlePost2] = await db.insert(posts).values({
    externalUserId: drCarlos.externalId,
    authorData: drCarlos,
    type: "article",
    content: "Metanálise publicada no NEJM sobre uso de anticoagulantes orais diretos em FA. Resultados mostram redução significativa de AVC com melhor perfil de segurança comparado a varfarina.",
    contentPayload: {
      title: "Direct Oral Anticoagulants vs Warfarin in AF - NEJM Meta-analysis",
      pdfUrl: "https://www.nejm.org/doi/full/10.1056/NEJMoa1310907"
    },
    tags: ["cardiologia", "anticoagulacao", "evidencia"]
  }).returning();

  await db.insert(likes).values([
    { externalUserId: drRoberto.externalId, authorData: drRoberto, postId: articlePost2.id },
    { externalUserId: drLuciana.externalId, authorData: drLuciana, postId: articlePost2.id },
    { externalUserId: drJorge.externalId, authorData: drJorge, postId: articlePost2.id }
  ]);

  console.log("✅ Artigo (anticoagulação FA)");

  // ===== POST DE TEXTO - Discussão =====
  await db.insert(posts).values({
    externalUserId: drRoberto.externalId,
    authorData: drRoberto,
    type: "text",
    content: "Reflexão: A telemedicina veio para ficar, mas ainda vejo muitos colegas resistentes. Na neurologia, conseguimos fazer exame neurológico adequado em 80% dos casos via vídeo. E vocês, como tem sido a experiência nas outras especialidades?",
    tags: ["telemedicina", "discussao"]
  });

  console.log("✅ Post de texto (telemedicina)");

  console.log("🎉 Database seeded successfully with medical content!");
}

seed()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
