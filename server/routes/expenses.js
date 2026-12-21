import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { idParams } from '../schemas/common.js';
import { createExpenseBody, listExpensesQuery, updateExpenseBody } from '../schemas/expenses.js';
import * as expenses from '../services/expenses.js';

export function expenseRoutes() {
  const router = Router();
  const params = idParams;

  router.get('/', validate({ query: listExpensesQuery }), async (req, res) => {
    res.json({ expenses: await expenses.listExpenses(req.user._id, req.valid.query) });
  });

  router.post('/', validate({ body: createExpenseBody }), async (req, res) => {
    res.status(201).json({ expense: await expenses.createExpense(req.user._id, req.valid.body) });
  });

  router.patch('/:id', validate({ params, body: updateExpenseBody }), async (req, res) => {
    res.json({ expense: await expenses.updateExpense(req.user._id, req.valid.params.id, req.valid.body) });
  });

  router.delete('/:id', validate({ params }), async (req, res) => {
    await expenses.deleteExpense(req.user._id, req.valid.params.id);
    res.status(204).end();
  });

  return router;
}
