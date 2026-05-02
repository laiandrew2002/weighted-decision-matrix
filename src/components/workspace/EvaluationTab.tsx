import { Matrix, useMatrixStore } from '@/src/store/useMatrixStore';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { getColorForIndex } from '@/src/lib/colors';

export function EvaluationTab({ matrix }: { matrix: Matrix }) {
  const setScore = useMatrixStore((state) => state.setScore);

  if (matrix.options.length === 0 || matrix.criteria.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground flex-col gap-2">
        <p>You need at least one option and one criterion to evaluate.</p>
      </div>
    );
  }

  // Calculate grid template columns based on criteria length
  // e.g., 200px for option name, then 1fr for each criterion, min 140px
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `minmax(200px, 1.5fr) repeat(${matrix.criteria.length}, minmax(140px, 1fr))`,
  };

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="p-6 pb-4 border-b border-border bg-white flex-none">
         <h2 className="text-xl font-medium tracking-tight mb-1">Evaluate</h2>
         <p className="text-sm text-muted-foreground">Rate each option against your criteria on a scale of 1 to 10.</p>
      </div>
      
      <div className="flex-1 w-full overflow-auto bg-slate-50/30 min-h-0">
        <div className="min-w-max p-6">
          <TooltipProvider>
            <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
              
              {/* Header Row */}
              <div style={gridStyle} className="bg-slate-50 border-b border-border">
                <div className="p-4 font-semibold text-sm flex items-center border-r border-border/50 text-muted-foreground">
                  Options
                </div>
                {matrix.criteria.map((c, idx) => {
                  const color = getColorForIndex(idx + 3);
                  return (
                    <div key={c.id} className="p-4 flex flex-col gap-2 justify-center border-r border-border/50 last:border-0 relative group">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${color.bg} border ${color.border} flex-none`} />
                        <div className="font-medium text-sm text-foreground truncate" title={c.name}>{c.name}</div>
                      </div>
                      <div className="flex items-center justify-between">
                         <span className="text-xs text-muted-foreground uppercase opacity-70 tracking-wider">Wt: {c.weight}</span>
                         {c.isMustHave && (
                           <Tooltip>
                             <TooltipTrigger asChild>
                                <Badge variant="destructive" className="text-[10px] h-4 px-1 rounded-sm leading-none bg-red-100 text-red-700 hover:bg-red-100 border-none shadow-none">Must</Badge>
                             </TooltipTrigger>
                             <TooltipContent>Must-have criteria</TooltipContent>
                           </Tooltip>
                         )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Data Rows */}
              {matrix.options.map((option, rIndex) => {
                const color = getColorForIndex(rIndex);
                return (
                  <div 
                    key={option.id} 
                    style={gridStyle} 
                    className={`transition-colors hover:bg-slate-50/50 ${rIndex !== matrix.options.length - 1 ? 'border-b border-border/50' : ''}`}
                  >
                    <div className="p-4 font-medium text-sm flex items-center gap-2 border-r border-border/50">
                      <div className={`w-2 h-2 rounded-full ${color.bg} border ${color.border} flex-none`} />
                      {option.name}
                    </div>
                    {matrix.criteria.map((c) => {
                      const scoreKey = `${option.id}-${c.id}`;
                      const score = matrix.scores[scoreKey] || 0;
                      
                      return (
                        <div key={c.id} className="p-0 flex items-center justify-center border-r border-border/50 last:border-0 relative">
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={score || ''}
                            placeholder="-"
                            className="w-full h-full text-center text-lg font-mono outline-none focus:bg-primary/5 focus:ring-1 focus:ring-inset focus:ring-primary transition-all bg-transparent disabled:opacity-50"
                            onChange={(e) => {
                              let val = parseInt(e.target.value, 10);
                              if (isNaN(val)) val = 0;
                              if (val > 10) val = 10;
                              if (val < 0) val = 0;
                              setScore(matrix.id, option.id, c.id, val);
                            }}
                          />
                        </div>
                      )
                    })}
                  </div>
                );
              })}
            </div>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}
