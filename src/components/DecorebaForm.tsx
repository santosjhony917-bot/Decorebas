import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Decoreba } from '@/types/decoreba';

const formSchema = z.object({
  text: z.string().min(5, { message: "O texto deve ter pelo menos 5 caracteres." }),
  imageUrl: z.string().url({ message: "Deve ser um link de imagem válido (URL)." }).optional().or(z.literal('')),
  subject: z.string().min(1, { message: "A matéria é obrigatória." }), // Novo campo
  reviewValue: z.coerce.number().min(1, { message: "O valor deve ser no mínimo 1." }),
  reviewUnit: z.enum(['hours', 'days']),
});

type FormValues = z.infer<typeof formSchema>;

interface DecorebaFormProps {
  onAdd: (decoreba: Omit<Decoreba, 'id' | 'lastReviewed' | 'nextReview'>) => void;
}

export const DecorebaForm: React.FC<DecorebaFormProps> = ({ onAdd }) => {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      imageUrl: '',
      subject: 'Geral', // Valor padrão
      reviewValue: 24,
      reviewUnit: 'hours',
    },
  });

  const onSubmit = (values: FormValues) => {
    onAdd({
      text: values.text,
      imageUrl: values.imageUrl || '',
      subject: values.subject,
      reviewInterval: {
        value: values.reviewValue,
        unit: values.reviewUnit,
      },
    });
    form.reset({
        ...form.getValues(), // Mantém o subject e review interval
        text: '',
        imageUrl: '',
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4 border rounded-lg shadow-sm bg-card">
        <h2 className="text-xl font-semibold">Adicionar Nova Decoreba</h2>
        
        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Matéria / Tópico</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Matemática, História, Inglês..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="text"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Texto para Memorizar</FormLabel>
              <FormControl>
                <Textarea placeholder="Ex: A fórmula de Bhaskara é..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Link da Imagem (Opcional)</FormLabel>
              <FormControl>
                <Input placeholder="https://link-da-sua-imagem.com/..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex space-x-4 items-end">
          <FormField
            control={form.control}
            name="reviewValue"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Revisar a cada</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Valor" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="reviewUnit"
            render={({ field }) => (
              <FormItem className="w-32">
                <FormLabel>Unidade</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="hours">Horas</SelectItem>
                    <SelectItem value="days">Dias</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full">Salvar Decoreba</Button>
      </form>
    </Form>
  );
};