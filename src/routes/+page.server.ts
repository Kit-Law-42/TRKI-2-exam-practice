import { fail, redirect } from '@sveltejs/kit';
import { appendProof, readProof } from '#lib/server/history';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const { DB, learnerId } = locals.principal;
  return { entries: await readProof(DB, learnerId), operationId: crypto.randomUUID() };
};

export const actions: Actions = {
  append: async ({ request, locals }) => {
    const form = await request.formData().catch(() => null);
    const id = form?.get('operationId');
    if (!form || [...form.keys()].length !== 1 || typeof id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)) {
      return fail(400, { message: '記錄未能儲存，請重新載入再試。' });
    }

    const { DB, learnerId } = locals.principal;
    await appendProof(DB, learnerId, id);
    redirect(303, '/');
  }
};
