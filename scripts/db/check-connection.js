// npm run db:ping — checks that the server can reach the test database with the secret key:
// reads the test clients from seed.sql. Prints only names and counts, never keys.
import { createClient } from '@supabase/supabase-js';

const url = process.env.PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.log('Нет переменных PUBLIC_SUPABASE_URL и/или SUPABASE_SECRET_KEY — добавьте их в настройки облачной среды.');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await db.from('clients').select('name').order('name');
if (error) {
  console.log(`База ответила ошибкой: ${error.code ?? ''} ${error.message}`);
  process.exit(1);
}
console.log(`Подключение работает. Клиентов: ${data.length}${data.length ? ` (${data.map((c) => c.name).join(', ')})` : ''}`);
