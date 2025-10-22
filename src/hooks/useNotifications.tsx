import * as React from 'react';
import { showSuccess, showError } from '@/utils/toast';
import { useAuth } from './useAuth';
import { supabase } from '@/integrations/supabase/client';
import { VAPID_PUBLIC_KEY } from '@/lib/constants';

// Função utilitária para converter string base64 para Uint8Array
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function useNotifications() {
  const { user, session } = useAuth();
  const [permission, setPermission] = React.useState<NotificationPermission>(() => 
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  const requestPermission = React.useCallback(async () => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      showError("Este navegador não suporta notificações push.");
      return;
    }

    if (!user) {
        showError("Você precisa estar logado para ativar as notificações push.");
        return;
    }

    const newPermission = await Notification.requestPermission();
    setPermission(newPermission);

    if (newPermission === 'granted') {
      showSuccess("Permissão de notificação concedida!");
      
      try {
        const registration = await navigator.serviceWorker.ready;
        
        // 1. Tenta se inscrever para notificações push
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });

        // 2. Salva a assinatura no Supabase
        const { error } = await supabase
          .from('push_subscriptions')
          .upsert({
            user_id: user.id,
            subscription: subscription,
            endpoint: subscription.endpoint, // Usado para identificar e deletar assinaturas expiradas na Edge Function
          }, { onConflict: 'endpoint' });

        if (error) {
          console.error("Erro ao salvar assinatura no DB:", error);
          showError("Erro ao salvar a assinatura de notificação.");
          setIsSubscribed(false);
          return;
        }
        
        setIsSubscribed(true);
        showSuccess("Notificações push ativadas com sucesso!");

      } catch (error) {
        console.error("Erro ao se inscrever para push:", error);
        showError("Falha na inscrição de notificações push.");
        setIsSubscribed(false);
      }

    } else if (newPermission === 'denied') {
      showError("Permissão de notificação negada.");
      setIsSubscribed(false);
    }
  }, [user]);

  // Verifica o status da inscrição ao carregar
  React.useEffect(() => {
    if (permission === 'granted' && user && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        registration.pushManager.getSubscription().then(subscription => {
          setIsSubscribed(!!subscription);
        });
      });
    } else {
        setIsSubscribed(false);
    }
  }, [permission, user]);


  // Função para enviar notificação local (fallback/visual)
  const sendNotification = React.useCallback((title: string, body: string) => {
    if (permission === 'granted') {
      new Notification(title, {
        body: body,
        icon: '/favicon.ico',
        tag: 'decoreba-review',
      });
    }
  }, [permission]);

  // Função para enviar notificação push via Edge Function (para testes ou backend futuro)
  const sendPushNotification = React.useCallback(async (title: string, body: string) => {
    if (!session || !isSubscribed) {
        showError("Não é possível enviar push: usuário não logado ou não inscrito.");
        return;
    }

    try {
        const response = await fetch('https://aktlptznioflnpeswkts.supabase.co/functions/v1/send-push', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ title, body }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Falha ao enviar notificação push.');
        }

        showSuccess("Notificação push enviada (se o Service Worker estiver ativo).");
    } catch (error) {
        console.error("Erro ao invocar Edge Function:", error);
        showError(`Erro ao enviar push: ${error.message}`);
    }
  }, [session, isSubscribed]);


  return {
    permission,
    isSubscribed,
    requestPermission,
    sendNotification,
    sendPushNotification,
  };
}