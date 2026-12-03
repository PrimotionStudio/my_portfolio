/**
 * Puts the first blog post (written before the blog had a database) into the
 * database. Safe to run more than once.
 *
 *   bun run db:seed
 */
import "dotenv/config";
import { prisma } from "../src/lib/prisma";

const HELLO_POST = {
  slug: "hello",
  title: "Hello 👋",
  content: [
    "Hey, welcome to my little notebook! I'll be writing here about the stuff I build, servers I break and fix, and whatever I learn along the way. I'll keep it simple, promise.",
    "More soon. Thanks for dropping by.",
  ].join("\n\n"),
  status: "PUBLISHED",
  publishedAt: new Date("2026-11-24T09:00:00+01:00"),
} as const;

async function main() {
  await prisma.post.upsert({
    where: { slug: HELLO_POST.slug },
    update: {},
    create: HELLO_POST,
  });
  console.log("Seeded the hello post.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
