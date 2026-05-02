import { useState, useEffect } from 'react';
import { useMatrixStore } from '@/src/store/useMatrixStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ChevronLeft, Settings2, Table as TableIcon, Lightbulb, Pencil } from 'lucide-react';
import { ConfigurationTab } from './workspace/ConfigurationTab';
import { EvaluationTab } from './workspace/EvaluationTab';
import { InsightsTab } from './workspace/InsightsTab';

export function Workspace() {
  const currentMatrixId = useMatrixStore((state) => state.currentMatrixId);
  const setCurrentMatrix = useMatrixStore((state) => state.setCurrentMatrix);
  const matrices = useMatrixStore((state) => state.matrices);
  const updateMatrixTitle = useMatrixStore((state) => state.updateMatrixTitle);

  const matrix = matrices.find((m) => m.id === currentMatrixId);

  const [localTitle, setLocalTitle] = useState(matrix?.title || '');
  const [localDesc, setLocalDesc] = useState(matrix?.description || '');

  useEffect(() => {
    setLocalTitle(matrix?.title || '');
    setLocalDesc(matrix?.description || '');
  }, [matrix?.id]);

  if (!matrix) {
    return <div className="p-12 text-center text-muted-foreground">Matrix not found.</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-[#f5f5f5]">
      {/* Top Header Navigation */}
      <header className="flex-none bg-white border-b border-border px-6 py-4 flex items-center justify-between z-10 sticky top-0">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full" 
            onClick={() => setCurrentMatrix(null)}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex flex-col relative group">
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-muted/50 transition-colors focus-within:bg-muted/50 border border-transparent hover:border-border focus-within:border-primary">
              <Input 
                value={localTitle}
                onChange={(e) => {
                  setLocalTitle(e.target.value);
                  updateMatrixTitle(matrix.id, e.target.value, matrix.description);
                }}
                placeholder="Matrix Title"
                className="text-lg font-semibold h-8 border-none shadow-none focus-visible:ring-0 px-0 rounded-none w-[300px] bg-transparent"
              />
              <Pencil className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          Auto-saved
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col w-full max-w-7xl mx-auto px-6 py-6 pb-0">
        <Tabs defaultValue="evaluate" className="w-full flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-6 flex-none">
            <div className="flex items-center w-[500px] px-3 py-1 rounded-lg hover:bg-white/50 border border-transparent hover:border-border/50 transition-colors group focus-within:bg-white/50 focus-within:border-border/50">
              <Input
                 value={localDesc}
                 onChange={(e) => {
                   setLocalDesc(e.target.value);
                   updateMatrixTitle(matrix.id, matrix.title, e.target.value);
                 }}
                 placeholder="Add context to this decision..."
                 className="text-muted-foreground bg-transparent border-none shadow-none focus-visible:ring-0 px-0 flex-1 h-8"
              />
              <Pencil className="w-3.5 h-3.5 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <TabsList className="grid grid-cols-3 w-[400px] h-10 p-1 bg-white/50 border border-border/50 rounded-full shadow-sm">
              <TabsTrigger value="configure" className="rounded-full flex gap-2"><Settings2 className="w-4 h-4"/> Setup</TabsTrigger>
              <TabsTrigger value="evaluate" className="rounded-full flex gap-2"><TableIcon className="w-4 h-4"/> Evaluate</TabsTrigger>
              <TabsTrigger value="insights" className="rounded-full flex gap-2"><Lightbulb className="w-4 h-4"/> Insights</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col border border-border/50 bg-white shadow-sm rounded-t-[24px] min-h-0">
            <TabsContent value="configure" className="m-0 flex-1 data-[state=active]:flex flex-col min-h-0">
              <ConfigurationTab matrix={matrix} />
            </TabsContent>
            <TabsContent value="evaluate" className="m-0 flex-1 data-[state=active]:flex flex-col min-h-0">
              <EvaluationTab matrix={matrix} />
            </TabsContent>
            <TabsContent value="insights" className="m-0 flex-1 data-[state=active]:flex flex-col min-h-0">
              <InsightsTab matrix={matrix} />
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
