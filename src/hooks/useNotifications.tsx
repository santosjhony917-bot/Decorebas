import * as React from 'react';
import { showSuccess, showError } from '@/utils/toast';

export function useNotifications() {
  const [permission, setPermission] = React.useState<NotificationPermission>(() => 
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );

  const requestPermission = React.useCallback(() => {
    if (!('Notification' in window)) {
      showError("Este navegador não suporta notificações.");
      return;
    }

    Notification.requestPermission().then((newPermission) => {
      setPermission(newPermission);
      if (newPermission === 'granted') {
        showSuccess("Permissão de notificação concedida!");
      } else if (newPermission === 'denied') {
        showError("Permissão de notificação negada. Não poderemos enviar lembretes.");
      }
    });
  }, []);

  const sendNotification = React.useCallback((title: string, body: string) => {
    if (permission === 'granted') {
      new Notification(title, {
        body: body,
        icon: '/favicon.ico', // Usando o favicon como ícone
        tag: 'decoreba-review', // Agrupa notificações
      });
    }
  }, [permission]);

  return {
    permission,
    requestPermission,
    sendNotification,
  };
}