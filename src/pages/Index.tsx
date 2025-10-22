import { MadeWithDyad } from "@/components/made-with-dyad";
import { DecorebaForm } from "@/components/DecorebaForm";
import { DecorebaList } from "@/components/DecorebaList";
import { SubjectFilter } from "@/components/SubjectFilter";
import { useDecorebas } from "@/hooks/useDecorebas";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Bell, LogOut } from "lucide-react";
import * as React from "react";
import { showError, showSuccess } from "@/utils/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VAPID_PUBLIC_KEY } from "@/lib/constants";

const Index = () => {
  const { 
    isLoaded, 
    addDecoreba, 
    markAsReviewed, 
    deleteDecoreba, 
    getDecorebasForReview, 
    getUpcomingDecorebas,
    uniqueSubjects,
  } = useDecorebas();
  
  const { permission, isSubscribed, requestPermission, sendNotification, sendPushNotification } = useNotifications();
  const { user, signOut } = useAuth();

  const [selectedSubject, setSelectedSubject] = React.useState<string | 'all'>('all');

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

  const handleTestPush = () => {
    sendPushNotification("Teste de Push", "Esta é uma notificação enviada pelo servidor Supabase.");
  };

  // Lógica de Filtragem
  const filterDecorebas = (decorebas: typeof getDecorebasForReview) => {
    if (selectedSubject === 'all') {
      return decorebas;
    }
    return decorebas.filter(d => d.subject === selectedSubject);
  };

  const filteredReadyForReview = React.useMemo(() => filterDecorebas(getDecorebasForReview), [getDecorebasForReview, selectedSubject]);
  const filteredUpcomingDecorebas = React.useMemo(() => filterDecorebas(getUpcomingDecorebas), [getUpcomingDecorebas, selectedSubject]);


  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
            Decoreba App
          </h1>
          <p className="text-muted-foreground mt-1">
            Bem-vindo(a), {user?.email}.
          </p>
        </div>
        <Button onClick={signOut} variant="outline" size="icon">
          <LogOut className="h-4 w-4" />
        </Button>
      </header>

      <main className="space-y-10">
        <Card className="p-4">
          <CardContent className="p-0 space-y-2">
            <h3 className="font-semibold">Configuração de Notificações Push</h3>
            {permission === 'granted' && isSubscribed ? (
              <div className="flex items-center justify-between">
                <p className="text-sm text-green-600 dark:text-green-400">
                  ✅ Notificações Push Ativas.
                </p>
                <Button onClick={handleTestPush} variant="secondary" size="sm">
                  Testar Push
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {permission === 'denied' ? '❌ Permissão negada.' : '🔔 Ative para receber lembretes em segundo plano.'}
                </p>
                <Button onClick={requestPermission} variant="default" size="sm" disabled={permission === 'denied'}>
                  <Bell className="h-4 w-4 mr-2" />
                  Ativar Push
                </Button>
              </div>
            )}
            {VAPID_PUBLIC_KEY === "YOUR_VAPID_PUBLIC_KEY_HERE" && (
                <p className="text-xs text-red-500">
                    ⚠️ Chave VAPID não configurada. As notificações push não funcionarão.
                </p>
            )}
          </CardContent>
        </Card>

        <DecorebaForm onAdd={addDecoreba} />
        
        <div className="flex justify-end">
            <SubjectFilter 
                subjects={uniqueSubjects}
                selectedSubject={selectedSubject}
                onSelect={setSelectedSubject}
            />
        </div>

        <DecorebaList 
          readyForReview={filteredReadyForReview}
          upcoming={filteredUpcomingDecorebas}
          onReview={markAsReviewed}
          onDelete={deleteDecoreba}
        />
      </main>

      <MadeWithDyad />
    </div>
  );
};

export default Index;