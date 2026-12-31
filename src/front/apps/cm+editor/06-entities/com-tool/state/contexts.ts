import { contextCreator } from '#shared/lib/contextCreator';
import type { EditableCom } from '$cm+editor/shared/classes/EditableCom';

export const [CmEditorComToolComContext, useCmEditorComToolComContext] = contextCreator<EditableCom | nil>(null);
