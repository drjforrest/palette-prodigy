'use client';

import React, { useState, useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import type { Color } from '@/app/page';
import { Button } from '@/components/ui/button';
import { SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { generatePaletteAction, checkAccessibilityAction } from '@/app/actions';

const formSchema = z.object({
  mood: z.string().min(2, { message: 'Mood must be at least 2 characters.' }).max(50),
  useCase: z.string().min(2, { message: 'Use case must be at least 2 characters.' }).max(50),
  numberOfColors: z.number().min(2).max(12),
});

type AIAssistantSheetProps = {
  colors: Color[];
  setColors: React.Dispatch<React.SetStateAction<Color[]>>;
  setOpen: (open: boolean) => void;
};

export function AIAssistantSheet({ colors, setColors, setOpen }: AIAssistantSheetProps) {
  const { toast } = useToast();
  const [isGenerating, startGeneration] = useTransition();
  const [isChecking, startChecking] = useTransition();
  const [report, setReport] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mood: 'Professional',
      useCase: 'SaaS dashboard',
      numberOfColors: colors.length,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    startGeneration(async () => {
      const result = await generatePaletteAction(values);
      if (result.success && result.data) {
        const newColors = result.data.colors.map((hex, index) => ({
          id: Date.now() + index,
          hex,
          locked: false,
        }));
        setColors(newColors);
        toast({
          title: 'AI Palette Generated!',
          description: result.data.description,
        });
        setOpen(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: result.error,
        });
      }
    });
  };

  const handleCheckAccessibility = () => {
    setReport(null);
    startChecking(async () => {
      const hexColors = colors.map(c => c.hex);
      const result = await checkAccessibilityAction({ colors: hexColors });
      if (result.success && result.data) {
        setReport(result.data.accessibilityReport);
        toast({
          title: 'Accessibility Checked',
          description: 'Report is now available.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Check Failed',
          description: result.error,
        });
      }
    });
  };

  return (
    <SheetContent className="w-[400px] sm:w-[540px]">
      <ScrollArea className="h-full w-full pr-6">
        <SheetHeader>
          <SheetTitle>AI Palette Assistant</SheetTitle>
          <SheetDescription>Generate a new color palette based on your needs.</SheetDescription>
        </SheetHeader>
        <div className="py-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="mood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Mood</FormLabel>
                    <FormControl><Input placeholder="e.g., Energetic, Calm, Playful" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="useCase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Intended Use Case</FormLabel>
                    <FormControl><Input placeholder="e.g., Website, Mobile App, Charts" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="numberOfColors"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Colors: {field.value}</FormLabel>
                    <FormControl>
                      <Slider
                        min={2}
                        max={12}
                        step={1}
                        defaultValue={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isGenerating} className="w-full">
                {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Palette
              </Button>
            </form>
          </Form>

          <Separator className="my-8" />

          <div>
            <h3 className="text-lg font-medium">Accessibility Check</h3>
            <p className="text-sm text-muted-foreground">Analyze the current palette for WCAG contrast compliance.</p>
            <Button onClick={handleCheckAccessibility} disabled={isChecking} className="mt-4 w-full" variant="secondary">
              {isChecking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Check Current Palette
            </Button>
            {report && (
              <div className="mt-4 rounded-lg border bg-muted p-4">
                <h4 className="font-semibold mb-2">Accessibility Report</h4>
                <p className="text-sm whitespace-pre-wrap font-mono">{report}</p>
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </SheetContent>
  );
}
