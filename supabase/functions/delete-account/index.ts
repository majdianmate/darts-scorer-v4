// supabase/functions/delete-account/index.ts
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // élesben a saját domainedre szűkítsd
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'x-fn-version': 'delete-account-v2', // jelölő, a teszt után törölheted
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

  Deno.serve(async (req) => {
    console.log('delete-account called:', req.method) // a Logs fülön látszik majd
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return json({ error: 'Missing authorization' }, 401)

  // 1) Ki hív? A hívó saját tokenjéből derül ki, kliens által küldött id-ra nem hagyatkozunk
  const userClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } },
  )
  const { data: userData, error: userError } = await userClient.auth.getUser()
  if (userError || !userData.user) return json({ error: 'Unauthorized' }, 401)
  const userId = userData.user.id

  // 2) Admin jogú kliens (service role): csak itt, szerveren létezik
  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  // 3) Avatar fájlok törlése
  const { data: files } = await admin.storage.from('avatars').list(userId)
  if (files && files.length > 0) {
    await admin.storage.from('avatars').remove(files.map((f) => `${userId}/${f.name}`))
  }

  // 4) Az auth user törlése (a public.users sor az FK cascade miatt vele törlődik)
  const { error: deleteError } = await admin.auth.admin.deleteUser(userId)
  if (deleteError) return json({ error: deleteError.message }, 500)

  return json({ success: true })
})