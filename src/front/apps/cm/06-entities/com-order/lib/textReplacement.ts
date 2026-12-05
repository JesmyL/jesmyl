import { createContext, use } from 'react';
import { CmComOrderTextReplacementRenderValue } from './textReplacement.model';

export const CmComOrderTextReplacementContext = createContext<CmComOrderTextReplacementRenderValue | nil>(null);

export const useCmComOrderTextReplacement = () => use(CmComOrderTextReplacementContext);
