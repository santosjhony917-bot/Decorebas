import * as React from 'react';
import { Decoreba } from '@/types/decoreba';
import DecorebaItem from './DecorebaItem';
import { Separator } from '@/components/ui/separator';

interface DecorebaListProps {
  readyForReview: Decoreba[];
  upcoming: Decoreba[];
  onReview: (id: string) => void;
  onDelete: (id: string) => void;
}

export const DecorebaList: React.FC<DecorebaListProps> = ({ readyForReview, upcoming, onReview, onDelete }) => {
  return (
    <div className="space-y-8">
      {/* Seção de Itens Prontos para Revisão */}
      <div>
        <h2 className="text-2xl font-bold mb-4 text-red-600 dark:text-red-400">
          🚨 Prontos para Revisão ({readyForReview.length})
        </h2>
        {readyForReview.length === 0 ? (
          <p className="text-muted-foreground">Nenhuma decoreba pendente. Bom trabalho!</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {readyForReview.map(decoreba => (
              <DecorebaItem 
                key={decoreba.id} 
                decoreba={decoreba} 
                onReview={onReview} 
                onDelete={onDelete} 
                isReadyForReview={true}
              />
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Seção de Próximas Revisões */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Próximas Revisões ({upcoming.length})</h2>
        {upcoming.length === 0 ? (
          <p className="text-muted-foreground">Adicione sua primeira decoreba acima!</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map(decoreba => (
              <DecorebaItem 
                key={decoreba.id} 
                decoreba={decoreba} 
                onReview={onReview} 
                onDelete={onDelete} 
                isReadyForReview={false}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};