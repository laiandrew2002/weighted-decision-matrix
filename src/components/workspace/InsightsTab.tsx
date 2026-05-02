import { useMemo } from 'react';
import { Matrix } from '@/src/store/useMatrixStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getColorForIndex } from '@/src/lib/colors';

export function InsightsTab({ matrix }: { matrix: Matrix }) {
  const { results, maxPossibleScore } = useMemo(() => {
    let maxPossible = 0;
    matrix.criteria.forEach((c) => {
      maxPossible += 10 * c.weight;
    });

    const res = matrix.options.map((option) => {
      let totalScore = 0;
      matrix.criteria.forEach((c) => {
        const scoreKey = `${option.id}-${c.id}`;
        const score = matrix.scores[scoreKey] || 0;
        totalScore += score * c.weight;
      });

      return {
        ...option,
        totalScore,
        percentage: maxPossible > 0 ? (totalScore / maxPossible) * 100 : 0,
      };
    });

    // Sort by total score descending
    res.sort((a, b) => b.totalScore - a.totalScore);

    return { results: res, maxPossibleScore: maxPossible };
  }, [matrix]);

  if (matrix.options.length === 0 || matrix.criteria.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground flex-col gap-2">
        <p>You need options and criteria to see insights.</p>
      </div>
    );
  }

  const winner = results[0];
  const hasScores = results.some(r => r.totalScore > 0);

  return (
    <div className="h-full flex flex-col bg-slate-50/30 min-h-0">
      <div className="flex-1 overflow-y-auto min-h-0 p-6 space-y-6">
        
        {/* Summary Card */}
        <Card className="rounded-[24px] border border-border shadow-sm bg-white overflow-hidden relative">
          <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
          <CardHeader className="pl-8 pb-2">
             <CardTitle className="text-xl">Recommendation</CardTitle>
             <CardDescription>Based on your weighted criteria</CardDescription>
          </CardHeader>
          <CardContent className="pl-8">
            {hasScores ? (
               <div className="space-y-2 mt-2">
                 <div className="text-3xl font-light tracking-tight">
                    <span className="font-semibold">{winner.name}</span> seems to be the best choice.
                 </div>
                 <p className="text-muted-foreground text-sm">
                   It scored <strong>{winner.totalScore} / {maxPossibleScore}</strong> ({winner.percentage.toFixed(1)}%).
                 </p>
               </div>
            ) : (
               <div className="text-muted-foreground mt-2">Please evaluate the options to see a recommendation.</div>
            )}
          </CardContent>
        </Card>

        {/* Charts & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="rounded-[24px] border border-border shadow-sm bg-white">
            <CardHeader>
              <CardTitle>Score Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#8E9299', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#8E9299', fontSize: 12 }}
                    />
                    <RechartsTooltip 
                      cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e5e5e5', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                    />
                    <Bar dataKey="totalScore" radius={[6, 6, 0, 0]}>
                      {results.map((entry, index) => {
                         const color = getColorForIndex(matrix.options.findIndex(o => o.id === entry.id));
                         return <Cell key={`cell-${index}`} fill={color.hex} opacity={index === 0 ? 1 : 0.8} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[24px] border border-border shadow-sm bg-white">
            <CardHeader>
              <CardTitle>Detailed Rankings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {results.map((r, index) => {
                const color = getColorForIndex(matrix.options.findIndex(o => o.id === r.id));
                return (
                <div key={r.id} className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${index === 0 ? color.bg + ' ' + color.text : 'bg-muted text-muted-foreground'}`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${color.bg} border ${color.border}`} />
                         {r.name}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">{r.totalScore} pts</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                         className={`h-full rounded-full transition-all ${color.bg}`} 
                         style={{ width: `${r.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              )})}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
