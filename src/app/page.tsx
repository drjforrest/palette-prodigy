'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Lock, Unlock, GripVertical, RefreshCw, Wand2, Plus, Minus, Eye, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sheet, SheetTrigger } from '@/components/ui/sheet';
import { AIAssistantSheet } from '@/components/ai-assistant-sheet';
import { generateRandomHexColor, getTextColorForBackground } from '@/lib/color-utils';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

export type Color = {
  id: number;
  hex: string;
  locked: boolean;
};

const MAX_COLORS = 12;
const MIN_COLORS = 2;

export default function PaletteProdigyHome() {
  const [colors, setColors] = useState<Color[]>([
    { id: 1, hex: '#C08497', locked: false },
    { id: 2, hex: '#F7AF9D', locked: false },
    { id: 3, hex: '#F7E3AF', locked: false },
    { id: 4, hex: '#D8CEE6', locked: false },
    { id: 5, hex: '#A1A1AA', locked: false },
  ]);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const { toast } = useToast();

  const handleRandomize = useCallback(() => {
    setColors(prevColors =>
      prevColors.map(color =>
        color.locked ? color : { ...color, hex: generateRandomHexColor() }
      )
    );
    toast({ title: "Palette Randomized!", description: "Unlocked colors have been updated." });
  }, [toast]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
        e.preventDefault();
        handleRandomize();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleRandomize]);

  const toggleLock = (id: number) => {
    setColors(prevColors =>
      prevColors.map(color =>
        color.id === id ? { ...color, locked: !color.locked } : color
      )
    );
  };

  const addColor = () => {
    if (colors.length < MAX_COLORS) {
      setColors([...colors, { id: Date.now(), hex: generateRandomHexColor(), locked: false }]);
    } else {
      toast({ variant: "destructive", title: "Limit Reached", description: `You can have a maximum of ${MAX_COLORS} colors.` });
    }
  };

  const removeColor = () => {
    if (colors.length > MIN_COLORS) {
      setColors(colors.slice(0, -1));
    } else {
      toast({ variant: "destructive", title: "Limit Reached", description: `You need at least ${MIN_COLORS} colors.` });
    }
  };

  const handleDragStart = (id: number) => {
    setDraggedId(id);
  };

  const handleDrop = (targetId: number) => {
    if (draggedId === null) return;
    
    const newColors = [...colors];
    const draggedIndex = newColors.findIndex(c => c.id === draggedId);
    const targetIndex = newColors.findIndex(c => c.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1 || draggedIndex === targetIndex) return;

    const [draggedItem] = newColors.splice(draggedIndex, 1);
    newColors.splice(targetIndex, 0, draggedItem);

    setColors(newColors);
  };
  
  const handleDragEnd = () => {
    setDraggedId(null);
  };

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    toast({ title: `Copied ${hex} to clipboard!` });
  };
  
  const handleExport = () => {
    const hexCodes = colors.map(c => c.hex).join(', ');
    toast({
      title: 'Export Palette',
      description: `Ready to export: ${hexCodes}`,
    });
  };

  const colorsQuery = useMemo(() => colors.map(c => c.hex.substring(1)).join(','), [colors]);

  return (
    <TooltipProvider>
      <main className="h-screen w-screen overflow-hidden flex flex-col">
        <header className="absolute top-0 left-0 right-0 z-20 p-4">
          <div className="flex items-center justify-between max-w-7xl mx-auto bg-background/50 backdrop-blur-sm p-2 rounded-lg border">
            <h1 className="text-xl font-bold font-headline">Palette Prodigy</h1>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={handleRandomize}><RefreshCw className="h-4 w-4" /></Button>
              <Sheet open={isAiSheetOpen} onOpenChange={setIsAiSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon"><Wand2 className="h-4 w-4" /></Button>
                </SheetTrigger>
                <AIAssistantSheet colors={colors} setColors={setColors} setOpen={setIsAiSheetOpen} />
              </Sheet>
              <Button variant="outline" size="icon" onClick={addColor} disabled={colors.length >= MAX_COLORS}><Plus className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" onClick={removeColor} disabled={colors.length <= MIN_COLORS}><Minus className="h-4 w-4" /></Button>
              <Button asChild variant="outline">
                <Link href={`/shades?colors=${colorsQuery}`}>
                  <Eye className="mr-2 h-4 w-4" /> View Shades
                </Link>
              </Button>
              <Button onClick={handleExport} variant="default">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-grow flex">
          <AnimatePresence>
            {colors.map((color) => (
              <motion.div
                key={color.id}
                layout
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: `${100 / colors.length}%` }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                style={{ backgroundColor: color.hex, color: getTextColorForBackground(color.hex) }}
                className="group relative h-full flex items-end justify-center p-8 transition-all duration-300"
                draggable
                onDragStart={() => handleDragStart(color.id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if(draggedId !== color.id) e.currentTarget.style.filter = "brightness(1.2)";
                }}
                onDragLeave={(e) => e.currentTarget.style.filter = "brightness(1)"}
                onDrop={() => handleDrop(color.id)}
                onDragEnd={handleDragEnd}
              >
                <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="cursor-grab active:cursor-grabbing h-12 w-12" onMouseDown={(e) => e.stopPropagation()}>
                        <GripVertical className="h-8 w-8" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Drag to reorder</p></TooltipContent>
                  </Tooltip>
                </div>

                <div className="flex flex-col items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <h2 className="text-2xl font-bold font-code tracking-widest">{color.hex}</h2>
                  <div className="flex gap-2">
                     <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => handleCopyHex(color.hex)}><Copy/></Button>
                        </TooltipTrigger>
                        <TooltipContent><p>Copy Hex</p></TooltipContent>
                      </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => toggleLock(color.id)}>
                          {color.locked ? <Lock /> : <Unlock />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent><p>{color.locked ? 'Unlock' : 'Lock'} Color</p></TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>
    </TooltipProvider>
  );
}
