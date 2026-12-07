const localeDictCheckKeySentinel = 3.16;

export const checkLocaleDictIntegrity = (dict: Record<number, unknown>, checkKey: number) =>
  dict[checkKey] === localeDictCheckKeySentinel;
