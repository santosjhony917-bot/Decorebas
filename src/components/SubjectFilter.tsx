import * as React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { BookOpen } from 'lucide-react';

interface SubjectFilterProps {
  subjects: string[];
  selectedSubject: string | 'all';
  onSelect: (subject: string | 'all') => void;
}

export const SubjectFilter: React.FC<SubjectFilterProps> = ({ subjects, selectedSubject, onSelect }) => {
  return (
    <div className="flex flex-col space-y-1">
      <Label htmlFor="subject-filter" className="text-sm font-medium flex items-center">
        <BookOpen className="h-4 w-4 mr-2 text-primary" />
        Filtrar por Matéria
      </Label>
      <Select 
        value={selectedSubject} 
        onValueChange={onSelect}
      >
        <SelectTrigger id="subject-filter" className="w-[200px]">
          <SelectValue placeholder="Todas as Matérias" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as Matérias</SelectItem>
          {subjects.map(subject => (
            <SelectItem key={subject} value={subject}>
              {subject}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};