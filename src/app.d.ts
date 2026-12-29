import type { Principal } from '#lib/server/principal';

declare global {
  namespace App {
    interface Locals {
      principal: Principal;
    }
  }
}

export {};
