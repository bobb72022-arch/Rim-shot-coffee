# Rim Shot Coffee Employee Portal

A branded, GitHub Pages-hosted employee register and management portal for FiveM RP. Supabase provides authentication, database, private receipt storage and a server-side Edge Function that posts to Discord using a bot token.

## Included
- Employee sign-in
- Role-aware navigation: `employee`, `management`, `owner`
- Menu register and order completion
- Employee clock-in / clock-out and shift history
- Expense entry with private receipt uploads
- Management sales/expense reports, staff directory and audit log
- Discord bot notifications for shifts, sales and expenses
- Rim Shot Coffee cream / espresso / mocha / sage visual theme

> This is a starter implementation. Configure and test it with test accounts before using it for live RP operations. It records fictional server-currency transactions, not real payments or payroll.

## 1. Create the GitHub repository
1. Create a new GitHub repository named `rim-shot-coffee-portal`.
2. Upload the contents of this folder to the repository root (not the zip file).
3. In repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Wait for GitHub Pages to publish the site.

## 2. Create Supabase project
1. Create a project at https://supabase.com.
2. In **Project Settings → API**, copy the Project URL and anon/publishable key.
3. Open `app.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`
4. Commit and push the change. The anon key is designed for browser use. NEVER place the `service_role` key in `app.js` or any public GitHub file.

## 3. Create database and first owner
1. In Supabase **SQL Editor**, run all of `supabase/schema.sql`.
2. In **Authentication → Users**, create your owner account with your email and a temporary password.
3. Copy that user's UUID.
4. In SQL Editor, run this with your real UUID and display name:

```sql
insert into public.profiles(id, full_name, role, job_title)
values ('PASTE-AUTH-USER-UUID-HERE', 'Your Name', 'owner', 'Owner');
```

5. Sign in to the portal. Add employee accounts under **Authentication → Users** in Supabase, then create their matching `profiles` rows with role `employee` or `management`.
6. Require unique accounts for each staff member. Do not share logins or PINs.

## 4. Configure Discord bot
1. In the Discord Developer Portal, create an application and add a Bot.
2. Enable the bot and copy its token. Keep it private.
3. Invite the bot to your Discord server with permission to **View Channels** and **Send Messages** in the target channels. Do not grant Administrator.
4. Enable Developer Mode in Discord, then right-click each channel and copy its ID:
   - `#staff-shifts`
   - `#daily-sales`
   - `#expenses-and-receipts`
5. In Supabase CLI, link your project and set secrets:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set DISCORD_BOT_TOKEN=YOUR_BOT_TOKEN
supabase secrets set DISCORD_STAFF_SHIFTS_CHANNEL_ID=YOUR_STAFF_SHIFTS_CHANNEL_ID
supabase secrets set DISCORD_DAILY_SALES_CHANNEL_ID=YOUR_DAILY_SALES_CHANNEL_ID
supabase secrets set DISCORD_EXPENSES_CHANNEL_ID=YOUR_EXPENSES_CHANNEL_ID
```

6. Deploy the function:

```bash
supabase functions deploy discord-notify
```

The Edge Function validates the signed-in user and active staff profile before it uses the bot token. The bot token is never sent to the browser.

## 5. Add employees and roles
Create an Auth user for each employee, then insert a profile row:

```sql
insert into public.profiles(id, full_name, role, job_title)
values ('AUTH-USER-UUID', 'Employee Name', 'employee', 'Barista');
```

Allowed roles:
- `employee`
- `management`
- `owner`

Only the owner can update profiles using the supplied RLS policy. Management can view the staff directory and business reports.

## 6. Important notes and recommended hardening
- GitHub Pages is static hosting. The database and privileged Discord integration run in Supabase.
- GitHub Pages is public by default. Do not put private records, bot tokens, service keys, passwords or secrets in the repository.
- Configure Supabase Auth **Site URL** and allowed redirect URLs to your exact GitHub Pages URL.
- Consider enabling email confirmation, strong passwords and MFA for management/owner accounts.
- The current register inserts a sale and then its line items in two requests. For strict all-or-nothing sales, replace this with a server-side transactional RPC before production use.
- The current portal stores receipt files privately; this starter UI does not yet provide a signed-link viewer or approval workflow.
- Management/owner reporting is protected by RLS. Employees can see their own shifts, sales and expenses.
- Test clock-in/out, simultaneous clock attempts, sales, receipts, RLS and Discord notifications with test users first.
- For a real multi-employee business, add server-side validation of menu prices and sale totals (do not trust browser-submitted prices), manager-approved refunds/voids, rate limiting and backups before relying on the records.

## 7. Menu
The starter register menu and prices are defined in `app.js` to match the Rim Shot Coffee menu supplied in the project brief. Update the `menu` array there when prices or items change.

## Business details
**Rim Shot Coffee**  
Good Coffee. Good People. Good Days.  
285 — Corner of Cholla Springs Ave & Lolita Ave  
West Jordan, San Andreas
