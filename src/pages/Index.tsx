import { MadeWithDyad } from "@/components/made-with-dyad";
import { DecorebaForm } from "@/components/DecorebaForm";
import { DecorebaList } from "@/components/DecorebaList";
import { useDecorebas } from "@/hooks/useDecorebas";
import { useNotifications } from "@/hooks/useNotifications";
import { Loader2, Bell } from "lucide-react";
import * as React from "react";
import { showError } from "@/utils/toast";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { 
    isLoaded, 
    addDecoreba, 
    markAsReviewed, 
    deleteDecoreba, 
    getDecorebasForReview, 
    getUpcomingDecorebas 
  } = useDecorebas();
  
  const { permission, requestPermission, sendNotification } = useNotifications();

  // Lógica de Notificação Visual/Toast
  React.useEffect(() => {
    if (isLoaded && getDecorebasForReview.length > 0) {
      const count = getDecorebasForReview.length;
      const message = `Você tem ${count} decoreba(s) pendente(s) para revisão!`;
      
      // 1. Notificação Toast (dentro do app)
      showError(message);

      // 2. Notificação do Navegador (se permitido)
      if (permission === 'granted') {
        sendNotification("Hora de Revisar!", message);
      }
    }
  }, [isLoaded, getDecorebasForReview.length, permission, sendNotification]);


  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl text-center">
          Decoreba App
        </h1>
        <p className="text-center text-muted-foreground mt-2">
          Seu sistema de repetição espaçada para memorização.
        </p>
        
        {permission !== 'granted' && (
          <div className="mt-4 text-center">
            <Button onClick={requestPermission} variant="outline" className="space-x-2">
              <Bell className="h-4 w-4" />
              <span>Ativar Lembretes do Navegador</span>
            </Button>
            {permission === 'denied' && (
              <p className="text-xs text-red-500 mt-1">Permissão negada. Verifique as configurações do seu navegador.</p>
            )}
          </div>
        )}
      </header>

      <main className="space-y-10">
        <DecorebaForm onAdd={addDecoreba} />
        
        <DecorebaList 
          readyForReview={getDecorebasForReview}
          upcoming={getUpcomingDecorebas}
          onReview={markAsReviewed}
          onDelete={deleteDecoreba}
        />
      </main>

      <MadeWithDyad />
    </div>
  );
};

export default Index;