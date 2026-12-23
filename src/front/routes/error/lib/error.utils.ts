export const takeErrorText = (error: unknown) => {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.stack || error.message;
  return String(error);
};

export const takeErrorReportParts = (error: unknown) => {
  if (error instanceof Error) return { message: error.message, stack: error.stack };
  if (typeof error === 'string') return { message: error, stack: null };
  return { message: String(error), stack: null };
};
