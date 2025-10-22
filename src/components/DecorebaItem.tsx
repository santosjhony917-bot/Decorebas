import * as React from 'react';
import { Decoreba } from '@/types/decoreba';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Trash2, CheckCircle } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface DecorebaItemProps {
  decoreba: Decoreba;
  onReview: (id: string) => void;
  onDelete: (id: string) => void;
  isReadyForReview: boolean;
}

const DecorebaItem: React.FC<DecorebaItemProps> = ({ decoreba, onReview, onDelete, isReadyForReview }) => {
  const nextReviewDate = new Date(decoreba.nextReview);
  const lastReviewedDate = new Date(decoreba.lastReviewed);

  const timeUntilReview = formatDistanceToNow(nextReviewDate, { addSuffix: true, locale: ptBR });
  const lastReviewedFormatted = format(lastReviewedDate, 'dd/MM/yyyy HH:mm', { locale: ptBR });

  const reviewIntervalText = `A cada ${decoreba.reviewInterval.value} ${decoreba.reviewInterval.unit === 'hours' ? 'horas' : 'dias'}`;

  return (
    <Card className={cn(
      "transition-all duration-300",
      isReadyForReview ? "border-4 border-yellow-500 shadow-lg bg-yellow-50/50 dark:bg-yellow-950/50" : "hover:shadow-md"
    )}>
      <CardHeader>
        <CardTitle className="flex justify-between items-start">
          <span className={isReadyForReview ? "text-yellow-700 dark:text-yellow-300" : ""}>
            Decoreba #{decoreba.id.substring(0, 4)}
          </span>
          <Button variant="ghost" size="icon" onClick={() => onDelete(decoreba.id)} className="text-red-500 hover:text-red-700">
            <Trash2 className="h-4 w-4" />
          </Button>
        </CardTitle>
        <CardDescription className="text-sm">{reviewIntervalText}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="mb-4 whitespace-pre-wrap">{decoreba.text}</p>
        
        {decoreba.imageUrl && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full mb-4">Ver Imagem</Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl p-0">
              <DialogHeader className="p-4">
                <DialogTitle>Imagem de Referência</DialogTitle>
              </DialogHeader>
              <div className="p-2">
                {/* Usando a tag img para carregar a imagem do link */}
                <img 
                  src={decoreba.imageUrl} 
                  alt="Imagem de referência para memorização" 
                  className="w-full h-auto object-contain max-h-[80vh]"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null; // Previne loop infinito
                    target.src = "/placeholder.svg"; // Fallback para imagem placeholder
                    console.error("Erro ao carregar imagem:", decoreba.imageUrl);
                  }}
                />
              </div>
            </DialogContent>
          </Dialog>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <p>Última Revisão: {lastReviewedFormatted}</p>
          <p className={cn("flex items-center", isReadyForReview ? "text-red-600 dark:text-red-400 font-medium" : "")}>
            <Clock className="h-3 w-3 mr-1" />
            Próxima Revisão: {isReadyForReview ? 'AGORA!' : timeUntilReview}
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={() => onReview(decoreba.id)} 
          className="w-full"
          variant={isReadyForReview ? "default" : "secondary"}
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Marcar como Revisado
        </Button>
      </CardFooter>
    </Card>
  );
};

export default DecorebaItem;