import { db } from "./db";
import { users, posts, likes, comments, pollVotes } from "@shared/schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create users
  const [user1, user2, user3] = await db.insert(users).values([
    {
      name: "Dra. Ana Silva",
      specialty: "Pediatria",
      crm: "234567-RJ",
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150&h=150"
    },
    {
      name: "Dr. Carlos Mendoza",
      specialty: "Cardiologia",
      crm: "145678-SP",
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150&h=150"
    },
    {
      name: "Dr. Jorge Sousa",
      specialty: "Cirurgião do Aparelho Digestivo",
      crm: "CRM 150754-SP",
      avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=150&h=150"
    }
  ]).returning();

  console.log("✅ Created users");

  // Create poll post
  const [pollPost] = await db.insert(posts).values({
    userId: user1.id,
    type: "poll",
    content: "Qual sua abordagem preferida para febre em lactentes?",
    contentPayload: {
      options: [
        { id: "opt1", text: "Paracetamol como primeira escolha" },
        { id: "opt2", text: "Dipirona quando > 6 meses" },
        { id: "opt3", text: "Medidas físicas primeiro" }
      ]
    }
  }).returning();

  // Add votes to poll
  await db.insert(pollVotes).values([
    { userId: user2.id, postId: pollPost.id, optionId: "opt1" },
    { userId: user3.id, postId: pollPost.id, optionId: "opt2" }
  ]);

  console.log("✅ Created poll post with votes");

  // Create image post
  const [imagePost] = await db.insert(posts).values({
    userId: user2.id,
    type: "image",
    content: "Discussão interessante sobre novas diretrizes da hipertensão arterial. Alguém já implementou os novos protocolos? Compartilho aqui o fluxograma atualizado.",
    contentPayload: {
      imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800"
    },
    tags: ["cardiologia", "hipertensão"]
  }).returning();

  // Add likes and comments to image post
  await db.insert(likes).values([
    { userId: user1.id, postId: imagePost.id },
    { userId: user3.id, postId: imagePost.id }
  ]);

  await db.insert(comments).values([
    {
      userId: user3.id,
      postId: imagePost.id,
      content: "Excelente publicação! Muito útil para casos em atendimento primário."
    },
    {
      userId: user1.id,
      postId: imagePost.id,
      content: "Concordo completamente. Protocolo muito bem estruturado."
    }
  ]);

  console.log("✅ Created image post with likes and comments");

  // Create text post
  await db.insert(posts).values({
    userId: user3.id,
    type: "text",
    content: "Alguém tem experiência com a nova técnica minimamente invasiva para hérnias? Estou considerando implementar no hospital.",
    tags: ["cirurgia"]
  });

  console.log("✅ Created text post");

  console.log("🎉 Database seeded successfully!");
}

seed()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
