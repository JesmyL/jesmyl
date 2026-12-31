import { makeRegExp } from 'regexpert';

export const isBotAgent = (agent: string | nil): agent is string => {
  if (!agent) return false;

  return makeRegExp('/(google|bing|yandex|duckduck|telegram|twitter)bot|slurp|vk\\.com/').test(agent.toLowerCase());
};

export const isProAgent = (agent: string | nil): boolean => {
  if (!agent) return false;

  return agent.includes('JESMYL_PRO');
};
