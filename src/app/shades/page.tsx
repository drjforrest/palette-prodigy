'use client';

import React, { Suspense } from 'use-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateShades, generateTints, getTextColorForBackground } from '@/lib/color-utils';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

function ShadesDisplay() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const colorsParam = searchParams.get('colors');
  const colors = colorsParam ? colorsParam.split(',').map(c => `#${c}`) : [];

  if (colors.length === 0) {
    return (
      <div className="text-center">
        <p>No colors provided. Please generate a palette first.</p>
        <Link href="/" passHref>
          <Button className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Generator
          </Button>
        </Link>
      </div>
    );
  }

  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    toast({ title: `Copied ${hex} to clipboard!` });
  };

  const ColorStrip = ({ hex }: { hex: string }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className="h-20 w-full rounded-md flex items-center justify-center text-sm font-mono cursor-pointer hover:scale-105 transition-transform"
          style={{ backgroundColor: hex, color: getTextColorForBackground(hex) }}
          onClick={() => handleCopy(hex)}
        >
          <span className="bg-black/20 p-1 rounded">{hex}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>Click to copy {hex}</p>
      </TooltipContent>
    </Tooltip>
  );

  return (
    <TooltipProvider>
      <div className="container mx-auto px-4 py-8">
        <header className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold font-headline">Shades & Tints</h1>
          <Link href="/" passHref>
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Generator
            </Button>
          </Link>
        </header>
        <div className="grid gap-8">
          {colors.map((color, idx) => (
            <Card key={idx}>
              <CardHeader>
                <CardTitle className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full border-2" style={{ backgroundColor: color }} />
                  Base Color: {color}
                  <Button variant="ghost" size="icon" onClick={() => handleCopy(color)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">Tints</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {generateTints(color).map((tint, tintIdx) => (
                      <ColorStrip key={tintIdx} hex={tint} />
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Shades</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    {generateShades(color).map((shade, shadeIdx) => (
                      <ColorStrip key={shadeIdx} hex={shade} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}

export default function ShadesPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading color variations...</div>}>
      <ShadesDisplay />
    </Suspense>
  );
}
