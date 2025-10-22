import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import webpush from 'https://esm.sh/web-push@3.6.7';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

// Configuração VAPID (Chaves devem ser definidas como Secrets no Supabase Console)
const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY');
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY');
const VAPID_SUBJECT = 'mailto:seu-email@exemplo.com'; // Substitua pelo seu contato

if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
  console.error("VAPID keys are missing. Push notifications will not work.");
} else {
  webpush.setVapidDetails(
    VAPID_SUBJECT,
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 1. Autenticação Manual (Verifica se o usuário está logado)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });
    }
    
    const token = authHeader.replace('Bearer ', '');
    
    // Inicializa o cliente Supabase com o token do usuário
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: { headers: { Authorization: req.headers.get('Authorization')! } },
      }
    );

    // Obtém o ID do usuário logado
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token or user not found' }), { status: 401, headers: corsHeaders });
    }
    
    const userId = user.id;

    // 2. Busca as assinaturas do usuário
    const { data: subscriptions, error: dbError } = await supabase
      .from('push_subscriptions')
      .select('subscription')
      .eq('user_id', userId);

    if (dbError) {
      console.error("Database error fetching subscriptions:", dbError);
      return new Response(JSON.stringify({ error: 'Database error' }), { status: 500, headers: corsHeaders });
    }

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(JSON.stringify({ message: 'No subscriptions found for user.' }), { status: 200, headers: corsHeaders });
    }

    // 3. Prepara e envia a notificação
    const { title, body } = await req.json();
    
    const payload = JSON.stringify({
      title: title || 'Lembrete de Revisão',
      body: body || 'Você tem decorebas pendentes!',
      icon: '/icons/icon-192x192.png',
      badge: '/favicon.ico',
      data: {
        url: '/', // Onde o usuário será redirecionado ao clicar
      }
    });

    const sendPromises = subscriptions.map(sub => {
      const pushSubscription = sub.subscription as webpush.PushSubscription;
      return webpush.sendNotification(pushSubscription, payload)
        .catch(async (err) => {
          console.error('Push failed for subscription:', err.statusCode, err.message);
          // Se a assinatura for inválida (ex: dispositivo desinstalou o PWA), remove do DB
          if (err.statusCode === 410) { // Gone
            console.log('Removing expired subscription.');
            await supabase.from('push_subscriptions').delete().eq('endpoint', pushSubscription.endpoint);
          }
        });
    });

    await Promise.all(sendPromises);

    return new Response(JSON.stringify({ message: 'Push notifications sent successfully.' }), {
      status: 200,
      headers: corsHeaders,
    });

  } catch (error) {
    console.error("Error processing request:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});