import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export type Criterion = {
  id: string;
  name: string;
  weight: number; // 1-10
  description?: string;
  isMustHave?: boolean;
};

export type Option = {
  id: string;
  name: string;
  description?: string;
  notes?: string;
};

export type Matrix = {
  id: string;
  title: string;
  description?: string;
  criteria: Criterion[];
  options: Option[];
  scores: Record<string, number>; // key: `${optionId}-${criterionId}`, value: number
  createdAt: number;
  updatedAt: number;
};

type MatrixStore = {
  matrices: Matrix[];
  currentMatrixId: string | null;
  // Actions
  createMatrix: (title: string, description?: string) => Matrix;
  createTemplate: (template: Partial<Matrix>) => Matrix;
  importMatrix: (matrix: Matrix) => void;
  exportMatrix: (id: string) => string | null;
  deleteMatrix: (id: string) => void;
  duplicateMatrix: (id: string) => void;
  setCurrentMatrix: (id: string | null) => void;
  
  // Matrix specific actions
  updateMatrixTitle: (id: string, title: string, description?: string) => void;
  
  addCriterion: (matrixId: string, name: string) => void;
  updateCriterion: (matrixId: string, id: string, updates: Partial<Criterion>) => void;
  deleteCriterion: (matrixId: string, id: string) => void;
  reorderCriteria: (matrixId: string, newOrder: Criterion[]) => void;
  
  addOption: (matrixId: string, name: string) => void;
  updateOption: (matrixId: string, id: string, updates: Partial<Option>) => void;
  deleteOption: (matrixId: string, id: string) => void;
  reorderOptions: (matrixId: string, newOrder: Option[]) => void;
  
  setScore: (matrixId: string, optionId: string, criterionId: string, value: number) => void;
};

export const useMatrixStore = create<MatrixStore>()(
  persist(
    (set, get) => ({
      matrices: [],
      currentMatrixId: null,

      createMatrix: (title, description) => {
        const newMatrix: Matrix = {
          id: uuidv4(),
          title,
          description,
          criteria: [
            { id: uuidv4(), name: 'Cost', weight: 8 },
            { id: uuidv4(), name: 'Quality', weight: 7 },
            { id: uuidv4(), name: 'Time', weight: 6 },
          ],
          options: [
            { id: uuidv4(), name: 'Option A' },
            { id: uuidv4(), name: 'Option B' },
          ],
          scores: {},
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          matrices: [newMatrix, ...state.matrices],
          currentMatrixId: newMatrix.id,
        }));
        return newMatrix;
      },

      createTemplate: (template) => {
        const newMatrix: Matrix = {
          id: uuidv4(),
          title: template.title || 'Untitled',
          description: template.description || '',
          criteria: template.criteria || [],
          options: template.options || [],
          scores: {},
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          matrices: [newMatrix, ...state.matrices],
          currentMatrixId: newMatrix.id,
        }));
        return newMatrix;
      },

      importMatrix: (parsed) => {
          const newMatrix = {
             ...parsed,
             id: uuidv4(), // generate new ID to avoid collisions
             createdAt: Date.now(),
             updatedAt: Date.now(),
          }
          set((state) => ({
            matrices: [newMatrix, ...state.matrices],
            currentMatrixId: newMatrix.id,
          }));
      },

      exportMatrix: (id) => {
         const state = get();
         const matrix = state.matrices.find((m) => m.id === id);
         if (!matrix) return null;
         return JSON.stringify(matrix, null, 2);
      },

      deleteMatrix: (id) =>
        set((state) => ({
          matrices: state.matrices.filter((m) => m.id !== id),
          currentMatrixId: state.currentMatrixId === id ? null : state.currentMatrixId,
        })),

      duplicateMatrix: (id) => {
        const state = get();
        const matrixToClone = state.matrices.find((m) => m.id === id);
        if (!matrixToClone) return;

        const cloned: Matrix = {
          ...matrixToClone,
          id: uuidv4(),
          title: `${matrixToClone.title} (Copy)`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          matrices: [cloned, ...state.matrices],
          currentMatrixId: cloned.id,
        }));
      },

      setCurrentMatrix: (id) => set({ currentMatrixId: id }),

      updateMatrixTitle: (id, title, description) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === id ? { ...m, title, description, updatedAt: Date.now() } : m
          ),
        })),

      addCriterion: (matrixId, name) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  criteria: [...m.criteria, { id: uuidv4(), name, weight: 5 }],
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),

      updateCriterion: (matrixId, id, updates) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  criteria: m.criteria.map((c) => (c.id === id ? { ...c, ...updates } : c)),
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),

      deleteCriterion: (matrixId, id) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  criteria: m.criteria.filter((c) => c.id !== id),
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),

      reorderCriteria: (matrixId, newOrder) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? { ...m, criteria: newOrder, updatedAt: Date.now() }
              : m
          ),
        })),

      addOption: (matrixId, name) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  options: [...m.options, { id: uuidv4(), name }],
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),

      updateOption: (matrixId, id, updates) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  options: m.options.map((o) => (o.id === id ? { ...o, ...updates } : o)),
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),

      deleteOption: (matrixId, id) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  options: m.options.filter((o) => o.id !== id),
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),

      reorderOptions: (matrixId, newOrder) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? { ...m, options: newOrder, updatedAt: Date.now() }
              : m
          ),
        })),

      setScore: (matrixId, optionId, criterionId, value) =>
        set((state) => ({
          matrices: state.matrices.map((m) =>
            m.id === matrixId
              ? {
                  ...m,
                  scores: { ...m.scores, [`${optionId}-${criterionId}`]: value },
                  updatedAt: Date.now(),
                }
              : m
          ),
        })),
    }),
    {
      name: 'decision-matrix-storage',
    }
  )
);
