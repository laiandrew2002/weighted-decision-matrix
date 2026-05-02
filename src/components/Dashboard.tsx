import React, { useRef } from 'react';
import { useMatrixStore } from '@/src/store/useMatrixStore';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel, DropdownMenuGroup } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Plus, Table, Copy, Trash, ArrowRight, Download, Upload, FileJson, Briefcase, Car, GraduationCap, Home } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export function Dashboard() {
  const matrices = useMatrixStore((state) => state.matrices);
  const createMatrix = useMatrixStore((state) => state.createMatrix);
  const createTemplate = useMatrixStore((state) => state.createTemplate);
  const importMatrix = useMatrixStore((state) => state.importMatrix);
  const exportMatrix = useMatrixStore((state) => state.exportMatrix);
  const setCurrentMatrix = useMatrixStore((state) => state.setCurrentMatrix);
  const duplicateMatrix = useMatrixStore((state) => state.duplicateMatrix);
  const deleteMatrix = useMatrixStore((state) => state.deleteMatrix);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateNew = () => {
    setTimeout(() => {
      createMatrix('Untitled Decision', 'Give your decision a little context...');
    }, 0);
  };

  const handleCreateTemplate = (type: string) => {
    setTimeout(() => {
      switch (type) {
        case 'job':
          createTemplate({
             title: 'Job Offer Comparison',
             description: 'Compare multiple job offers based on salary, benefits, and growth.',
             criteria: [
               { id: uuidv4(), name: 'Salary Base', weight: 9 },
               { id: uuidv4(), name: 'Equity / Bonus', weight: 6 },
               { id: uuidv4(), name: 'Work-Life Balance', weight: 8, isMustHave: true },
               { id: uuidv4(), name: 'Commute/Remote', weight: 7 },
               { id: uuidv4(), name: 'Career Growth', weight: 8 },
             ],
             options: [ { id: uuidv4(), name: 'Current Job' }, { id: uuidv4(), name: 'Offer A' } ]
          });
          break;
        case 'car':
          createTemplate({
             title: 'Used Car Comparison',
             description: 'Evaluate cars based on price, mileage, and reliability.',
             criteria: [
               { id: uuidv4(), name: 'Out-of-door Price', weight: 9 },
               { id: uuidv4(), name: 'Mileage', weight: 7 },
               { id: uuidv4(), name: 'Reliability Score', weight: 8, isMustHave: true },
               { id: uuidv4(), name: 'Insurance Cost', weight: 5 },
               { id: uuidv4(), name: 'Fuel Economy', weight: 6 },
             ],
             options: [ { id: uuidv4(), name: 'Car A' }, { id: uuidv4(), name: 'Car B' } ]
          });
          break;
        case 'house':
          createTemplate({
             title: 'House / Apartment Hunt',
             criteria: [
               { id: uuidv4(), name: 'Monthly Rent', weight: 10, isMustHave: true },
               { id: uuidv4(), name: 'Location / Vibes', weight: 8 },
               { id: uuidv4(), name: 'Square Footage', weight: 6 },
               { id: uuidv4(), name: 'Natural Light', weight: 7 },
               { id: uuidv4(), name: 'Noise Level', weight: 8 },
             ],
             options: [ { id: uuidv4(), name: 'Apartment 1' }, { id: uuidv4(), name: 'Apartment 2' } ]
          });
          break;
      }
    }, 0);
  };

  const handleExport = (id: string, title: string) => {
     const data = exportMatrix(id);
     if (data) {
       const blob = new Blob([data], { type: 'application/json' });
       const url = URL.createObjectURL(blob);
       const a = document.createElement('a');
       a.href = url;
       a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_matrix.json`;
       a.click();
       URL.revokeObjectURL(url);
       toast.success('Matrix exported successfully');
     }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.criteria && json.options) {
          setTimeout(() => {
            importMatrix(json);
            toast.success('Matrix imported successfully');
          }, 0);
        } else {
          toast.error('Invalid matrix JSON format');
        }
      } catch (err) {
        toast.error('Failed to parse JSON');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-light tracking-tight flex items-center gap-2">
            <Table className="w-8 h-8 text-primary" strokeWidth={1.5} />
            Decision<span className="font-semibold">Matrix</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Structure your thinking, clarify your choices.</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-full px-6 flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Templates
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-[16px]">
              <div className="flex flex-col">
                <span className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Start from a template</span>
                <DropdownMenuItem onClick={() => handleCreateTemplate('job')} className="gap-2 cursor-pointer">
                  <Briefcase className="w-4 h-4 text-muted-foreground" />
                  Job Offer Comparison
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleCreateTemplate('car')} className="gap-2 cursor-pointer">
                  <Car className="w-4 h-4 text-muted-foreground" />
                  Car Buying
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleCreateTemplate('house')} className="gap-2 cursor-pointer">
                  <Home className="w-4 h-4 text-muted-foreground" />
                  Apartment Hunt
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-muted-foreground" />
                Import JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={handleCreateNew} className="rounded-full px-6 flex items-center gap-2" variant="default">
            <Plus className="w-4 h-4" />
            New Decision
          </Button>
          <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleImport} />
        </div>
      </header>

      {matrices.length === 0 ? (
        <div className="text-center py-24 bg-white/50 backdrop-blur rounded-[24px] border border-border mt-8 shadow-sm">
          <Table className="w-12 h-12 text-muted mx-auto mb-4" strokeWidth={1} />
          <h3 className="text-lg font-medium text-foreground">No decisions yet</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto text-sm">
            Create your first decision matrix to start evaluating options against your personal criteria.
          </p>
          <Button onClick={handleCreateNew} variant="outline" className="mt-6 rounded-full">
            Create Matrix
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matrices.map((matrix) => (
            <Card key={matrix.id} onClick={() => setCurrentMatrix(matrix.id)} className="rounded-[24px] cursor-pointer hover:border-primary/50 transition-all hover:shadow-md border-border/50 bg-white group flex flex-col">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl line-clamp-1 group-hover:text-primary transition-colors">
                  {matrix.title || 'Untitled'}
                </CardTitle>
                <CardDescription className="line-clamp-2 min-h-10 text-sm">
                  {matrix.description || 'No description provided.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pb-4">
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <div><span className="font-medium text-foreground">{matrix.options.length}</span> Options</div>
                  <div><span className="font-medium text-foreground">{matrix.criteria.length}</span> Criteria</div>
                </div>
              </CardContent>
              <CardFooter className="pt-0 flex justify-between items-center border-t border-border/40 px-6 py-4 mt-auto">
                <span className="text-xs text-muted-foreground">
                  Updated {format(matrix.updatedAt, 'MMM d, yyyy')}
                </span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <TooltipProvider delay={300}>
                    <DropdownMenu>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                              <FileJson className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                        </TooltipTrigger>
                        <TooltipContent>Convert to JSON</TooltipContent>
                      </Tooltip>
                      <DropdownMenuContent align="end" className="rounded-[12px] min-w-[120px]">
                         <DropdownMenuItem onClick={() => handleExport(matrix.id, matrix.title || 'untitled')} className="gap-2 cursor-pointer">
                           <Download className="w-4 h-4 text-muted-foreground"/> Download JSON
                         </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => duplicateMatrix(matrix.id)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Copy</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-destructive hover:text-destructive" onClick={() => deleteMatrix(matrix.id)}>
                          <Trash className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <Button onClick={() => setCurrentMatrix(matrix.id)} variant="secondary" size="sm" className="ml-2 rounded-full flex gap-1 h-8">
                    Open <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
