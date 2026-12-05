import { Button } from '#shared/components/ui/button';
import { cmEditorComTabRpOpenedRuleiAtom } from '../state/atoms';

export const CmEditorComTabRpCulpritRuleButton = ({ rulei }: { rulei: number }) => (
  <Button
    icon="LinkSquare01"
    className="whitespace-nowrap"
    onClick={() => cmEditorComTabRpOpenedRuleiAtom.set(rulei)}
  />
);
