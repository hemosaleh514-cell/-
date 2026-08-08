const { PrismaClient } = require('@prisma/client');
async function main() {
  const p = new PrismaClient();
  const r = await p.$queryRawUnsafe('SELECT current_database() as db, current_schema as schema, version() as ver');
  console.log(JSON.stringify(r));
  const tables = await p.$queryRawUnsafe("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
  console.log('Tables:', JSON.stringify(tables));
  const cards = await p.card.findMany({ take: 3 });
  console.log('Cards count:', cards.length);
  if (cards[0]) console.log('First card keys:', Object.keys(cards[0]).filter(k => k !== 'id').join(', '));
  await p.$disconnect();
}
main().catch(e => console.error(e));
