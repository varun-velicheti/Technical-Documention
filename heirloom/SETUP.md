# Turning on family sharing

Family sharing lets your children and grandchildren open Heirloom on their own phones and see what you saved for them. It uses a free [Supabase](https://supabase.com) project as the shared server. You set it up once, in about 10 to 15 minutes.

## What you get
- **Invites by link.** On the Family page, press **Invite** next to a person, then send the link by WhatsApp, email or copy-paste. Each link works once.
- **Sign-in with a 6-digit email code.** There are no passwords to forget.
- **Each person sees only what is meant for them:** memories shared with everyone or marked for them, the treasures, gifts made for them, and their own future letters.
- **Letters stay locked on the server.** A letter's key is released only on its opening day, or when its keeper confirms the big day. Nobody can read it early, not even you.
- **Family members can add their side of a story.** Their memories appear in your story with "As told by …".

## Step 1: Create the project
1. Sign up at supabase.com. The free plan is enough.
2. Click **New project**. Pick a name such as `heirloom` and a region close to your family, such as Mumbai. Save the database password somewhere safe.

## Step 2: Create the tables and rules
1. In the project, open **SQL Editor**, then **New query**.
2. Open `supabase/schema.sql` from this folder, copy all of it, paste it in, and press **Run**.
3. You should see "Success. No rows returned".

## Step 3: Make the sign-in email include a code
1. Open **Authentication**, then **Emails** (sometimes listed under **Email Templates**), then **Magic Link**.
2. Add this line to the message: `Your Heirloom code is {{ .Token }}`
3. Save. Family members can now type the 6-digit code, or tap the link in the email.

## Step 4: Tell Supabase where your website lives
1. Publish Heirloom first: GitHub repository **Settings**, then **Pages**, then **Deploy from branch**. Your address will look like `https://<your-name>.github.io/Technical-Documention/heirloom/`.
2. In Supabase, open **Authentication**, then **URL Configuration**. Set **Site URL** to that address, and add it under **Redirect URLs** too.

## Step 5: Connect the app
Choose one option.

- **Option A (recommended):** open `assets/js/config.js` and paste your **Project URL** and **anon public key**. Find both in Supabase under **Project Settings**, then **API**. Commit and publish. Every device that opens your site is then connected automatically.
- **Option B:** open your published Heirloom, go to **Settings**, then **Family sharing**, and paste the two values there. Invite links then carry the connection, so family members don't need to set anything up.

The anon key is designed to be public. The rules in `schema.sql` decide who can see what.

## Step 6: Share
1. In Heirloom, start your own story (not the sample family).
2. Go to **Settings**, press **Turn on family sharing**, and sign in with your email code. Your story is uploaded.
3. On the **Family** page, press **Invite** next to each person and send them the link.
4. When they join, their card shows **✓ Joined**.

## Good to know
- **Your device is still the main copy.** Changes you make sync to the family within a couple of seconds.
- **Family members' devices** check for new stories when the app opens, every minute while it is open, and when they press **Check for new stories** in Settings.
- **Photos, videos and voice** are stored in a private storage bucket that only your family can read.
- **The preview link on claude.ai cannot reach Supabase,** so sharing works only on your own published website.
- **Sign-in emails:** Supabase's built-in email service is limited to a few emails per hour. For a real launch, connect your own email provider under **Authentication**, then **SMTP**.
