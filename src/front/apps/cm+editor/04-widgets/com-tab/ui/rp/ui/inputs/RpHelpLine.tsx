import { parseCmComTextReplacementHelpLine } from 'shared/utils/cm/com/textReplacement';

export const CmEditorComTabRpHelpLine = ({ line }: { line: string }) => (
  <p className="whitespace-pre-line">
    {parseCmComTextReplacementHelpLine(line).map((segment, segmenti) =>
      segment.isLiteral ? (
        <code
          key={segmenti}
          className="rounded bg-x5 px-1 py-1 font-mono text-[0.9em] break-all box-decoration-clone"
        >
          {segment.text}
        </code>
      ) : (
        segment.text
      ),
    )}
  </p>
);
