# Proofdesk

Claude writes the testimonial campaign. Proofdesk collects, moderates and displays the reviews. No AI inside, no AI keys.

## Deploy (about 15 minutes)
1. **Supabase**: create a free project. SQL Editor → paste `supabase/schema.sql` → Run.
2. Project Settings → API: copy the Project URL and the `service_role` key.
3. **GitHub**: push this folder to a new repo.
4. **Vercel**: Import the repo. Add env vars `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Deploy.
5. Open the live URL → "Create my free workspace" → copy the connector link from the dashboard.

## Connect to Claude
Claude → Settings → Connectors → Add custom connector → name `Proofdesk` → paste the link (`https://YOUR-APP.vercel.app/api/mcp?key=...`).

## Try it
Ask Claude: "Create a testimonial page for my Etsy planner shop, Paper & Pine."
Open the collection link, submit a review, then approve and edit it in the dashboard. Paste the embed snippet in any page to show approved reviews.
