export const UrlObserverStatus = ({ errorMessage, sourceHint }: { errorMessage: string; sourceHint: string }) => {
  return (
    <>
      {errorMessage && <div className="text-xKO">{errorMessage}</div>}
      {sourceHint && <div className="text-x7">{sourceHint}</div>}
    </>
  );
};
