import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// Browser-side Supabase client for components.
// Admin (service role) operations live in lib/supabase/admin.ts and run only on the server.
export const supabase = createClientComponentClient()
