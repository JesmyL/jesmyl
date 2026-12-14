import { takeAllUsersTiny } from 'back/apps/index/tinies/userTiny';

export const takeUsersByEmail = async () =>
  new Map(
    (await takeAllUsersTiny()).flatMap(user => {
      const email = user.uauth.email?.trim().toLowerCase();
      return email ? [[email, user] as const] : [];
    }),
  );
