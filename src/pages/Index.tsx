import { MadeWithDyad } from "@/components/made-with-dyad";
import { DecorebaForm } from "@/components/DecorebaForm";
import { DecorebaList } from "@/components/DecorebaList";
import { useDecorebas } from "@/hooks/useDecorebas";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { 
    isLoaded, 
    addDecoreba, 
    markAsReviewed, 
    deleteDecoreba, 
    getDecorebasForReview, 
    getUpcomingDecorebas 
  } = useDecorebas();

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