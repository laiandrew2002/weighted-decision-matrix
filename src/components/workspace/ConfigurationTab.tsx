import React, { useState } from 'react';
import { Matrix, Option, Criterion, useMatrixStore } from '@/src/store/useMatrixStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GripVertical, Plus, X } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { getColorForIndex } from '@/src/lib/colors';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableOptionItem: React.FC<{ option: Option; matrixId: string; index: number }> = ({ option, matrixId, index }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: option.id });
  const updateOption = useMatrixStore((state) => state.updateOption);
  const deleteOption = useMatrixStore((state) => state.deleteOption);

  const style = { transform: CSS.Transform.toString(transform), transition };
  const color = getColorForIndex(index);

  return (
    <div ref={setNodeRef} style={style} className={`flex items-center gap-3 p-3 bg-card border rounded-xl shadow-sm mb-2 group transition-colors focus-within:border-primary`}>
      <div {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
        <GripVertical className="w-4 h-4" />
      </div>
      <div className={`w-3 h-3 rounded-full ${color.bg} border ${color.border} flex-none`} />
      <div className="flex-1">
        <Input 
          value={option.name} 
          onChange={(e) => updateOption(matrixId, option.id, { name: e.target.value })}
          className="border-none shadow-none focus-visible:ring-0 h-8 bg-transparent px-0 font-medium"
        />
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteOption(matrixId, option.id)}>
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
}

const SortableCriterionItem: React.FC<{ criterion: Criterion; matrixId: string; index: number }> = ({ criterion, matrixId, index }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: criterion.id });
  const updateCriterion = useMatrixStore((state) => state.updateCriterion);
  const deleteCriterion = useMatrixStore((state) => state.deleteCriterion);

  const style = { transform: CSS.Transform.toString(transform), transition };
  const color = getColorForIndex(index + 3); // Stagger color index for variety

  return (
    <div ref={setNodeRef} style={style} className={`flex flex-col gap-3 p-4 bg-card border rounded-xl shadow-sm mb-3 group focus-within:border-primary`}>
      <div className="flex items-center gap-3">
        <div {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
          <GripVertical className="w-4 h-4" />
        </div>
        <div className={`w-3 h-3 rounded-full ${color.bg} border ${color.border} flex-none`} />
        <div className="flex-1">
          <Input 
            value={criterion.name} 
            onChange={(e) => updateCriterion(matrixId, criterion.id, { name: e.target.value })}
            className="border-none shadow-none font-medium focus-visible:ring-0 h-8 bg-transparent px-0"
          />
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteCriterion(matrixId, criterion.id)}>
          <X className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="pl-7 pr-2 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Weight: {criterion.weight}</Label>
              <span className="text-xs text-muted-foreground">{criterion.weight >= 8 ? 'High' : criterion.weight <= 3 ? 'Low' : 'Med'}</span>
            </div>
            <div onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
              <Slider
                value={[criterion.weight]}
                min={1}
                max={10}
                step={1}
                onValueChange={(val: any) => updateCriterion(matrixId, criterion.id, { weight: Array.isArray(val) ? val[0] : val })}
              />
            </div>
          </div>
        </div>
        <div className="flex bg-muted/50 p-2 rounded-lg gap-4">
          <div className="flex items-center space-x-2" onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            <Switch 
              id={`must-have-${criterion.id}`} 
              checked={criterion.isMustHave || false}
              onCheckedChange={(c) => updateCriterion(matrixId, criterion.id, { isMustHave: c })}
            />
            <Label htmlFor={`must-have-${criterion.id}`} className="text-xs">Must-have</Label>
          </div>
        </div>
      </div>
    </div>
  );
}


export function ConfigurationTab({ matrix }: { matrix: Matrix }) {
  const addOption = useMatrixStore((state) => state.addOption);
  const reorderOptions = useMatrixStore((state) => state.reorderOptions);
  
  const addCriterion = useMatrixStore((state) => state.addCriterion);
  const reorderCriteria = useMatrixStore((state) => state.reorderCriteria);

  const [newOption, setNewOption] = useState('');
  const [newCriterion, setNewCriterion] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEndOptions = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = matrix.options.findIndex((i) => i.id === active.id);
      const newIndex = matrix.options.findIndex((i) => i.id === over.id);
      reorderOptions(matrix.id, arrayMove(matrix.options, oldIndex, newIndex));
    }
  };

  const handleDragEndCriteria = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = matrix.criteria.findIndex((i) => i.id === active.id);
      const newIndex = matrix.criteria.findIndex((i) => i.id === over.id);
      reorderCriteria(matrix.id, arrayMove(matrix.criteria, oldIndex, newIndex));
    }
  };

  return (
    <div className="flex-1 min-h-0 w-full grid grid-cols-1 md:grid-cols-2 h-full divide-x divide-border">
      {/* Options Column */}
      <div className="flex flex-col h-full min-h-0 bg-slate-50/50">
        <div className="p-6 pb-4 border-b border-border/50 bg-white">
          <h2 className="text-xl font-medium tracking-tight mb-1">Options</h2>
          <p className="text-sm text-muted-foreground mb-4">What are the choices you are deciding between?</p>
          <div className="flex gap-2">
            <Input 
              placeholder="E.g., Company A..." 
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newOption.trim()) {
                  addOption(matrix.id, newOption.trim());
                  setNewOption('');
                }
              }}
              className="bg-white"
            />
            <Button onClick={() => {
              if (newOption.trim()) {
                  addOption(matrix.id, newOption.trim());
                  setNewOption('');
              }
            }} variant="secondary" className="gap-2">
              <Plus className="w-4 h-4"/> Add
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndOptions}>
            <SortableContext items={matrix.options} strategy={verticalListSortingStrategy}>
              {matrix.options.map((option, index) => (
                <SortableOptionItem key={option.id} option={option} matrixId={matrix.id} index={index} />
              ))}
            </SortableContext>
          </DndContext>
          {matrix.options.length === 0 && (
             <div className="text-center p-8 border-2 border-dashed border-border rounded-xl text-muted-foreground text-sm">
                No options added yet.
             </div>
          )}
        </div>
      </div>

      {/* Criteria Column */}
      <div className="flex flex-col h-full min-h-0 bg-slate-50/50">
        <div className="p-6 pb-4 border-b border-border/50 bg-white">
          <h2 className="text-xl font-medium tracking-tight mb-1">Criteria</h2>
          <p className="text-sm text-muted-foreground mb-4">What factors matter to making this decision?</p>
          <div className="flex gap-2">
            <Input 
              placeholder="E.g., Salary, Location..." 
              value={newCriterion}
              onChange={(e) => setNewCriterion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newCriterion.trim()) {
                  addCriterion(matrix.id, newCriterion.trim());
                  setNewCriterion('');
                }
              }}
              className="bg-white"
            />
            <Button onClick={() => {
              if (newCriterion.trim()) {
                  addCriterion(matrix.id, newCriterion.trim());
                  setNewCriterion('');
              }
            }} variant="secondary" className="gap-2">
              <Plus className="w-4 h-4"/> Add
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndCriteria}>
            <SortableContext items={matrix.criteria} strategy={verticalListSortingStrategy}>
              {matrix.criteria.map((criterion, index) => (
                <SortableCriterionItem key={criterion.id} criterion={criterion} matrixId={matrix.id} index={index} />
              ))}
            </SortableContext>
          </DndContext>
          {matrix.criteria.length === 0 && (
             <div className="text-center p-8 border-2 border-dashed border-border rounded-xl text-muted-foreground text-sm">
                No criteria added yet.
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
