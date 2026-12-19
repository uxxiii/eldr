/**
 * Creates (or promotes) an admin user.
 *
 *   npm run admin:create -- <email> "<Full Name>" [owner|admin|staff]
 *
 * If the email has no account yet, one is created and a temporary password
 * is printed — sign in at /admin/login and change it from Supabase (or use
 * "Forgot password" once email is configured).
 */
import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const [email, name, roleArg = 'owner'] = process.argv.slice(2).filter((a) => a !== '--');
const role = ['owner', 'admin', 'staff'].includes(roleArg) ? roleArg : 'owner';

if (!email || !name) {
  console.error('Usage: npm run admin:create -- you@example.com "Your Name" [owner|admin|staff]');
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

// Find an existing user with this email (paginate through users).
let userId: string | undefined;
for (let page = 1; !userId; page++) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  userId = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
  if (data.users.length < 200) break;
}

let tempPassword: string | null = null;
if (!userId) {
  tempPassword = randomBytes(9).toString('base64url');
  const { data, error } = await db.auth.admin.createUser({ email, password: tempPassword, email_confirm: true });
  if (error) {
    console.error(`Could not create user: ${error.message}`);
    process.exit(1);
  }
  userId = data.user.id;
}

const { error } = await db.from('admin_users').upsert({ user_id: userId, name, role, email, is_active: true });
if (error) {
  console.error(`Could not grant admin access: ${error.message} — did you run the migration?`);
  process.exit(1);
}

console.log(`✓ ${email} is now an ${role}.`);
if (tempPassword) console.log(`  Temporary password: ${tempPassword}\n  Sign in at /admin/login and change it.`);
