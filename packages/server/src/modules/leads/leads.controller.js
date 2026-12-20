import {
  listLeads,
  createLead,
  getLead,
  updateLead,
  deleteLead,
  bulkDeleteLeads,
  exportLeadsCsv,
} from './leads.service.js';

export async function listLeadsCtrl(req, res) {
  const { userId } = req.user;
  const {
    stage, priority, source, search, sort, order, page, limit,
  } = req.query;
  const result = await listLeads({
    userId, stage, priority, source, search, sort, order,
    page: page ? Number(page) : 1, limit: limit ? Number(limit) : 20,
  });
  res.status(200).json(result);
}

export async function createLeadCtrl(req, res) {
  const { userId } = req.user;
  const lead = await createLead({ userId, ...req.body });
  res.status(201).json(lead);
}

export async function getLeadCtrl(req, res) {
  const { userId } = req.user;
  const lead = await getLead({ id: req.params.id, userId });
  res.status(200).json(lead);
}

export async function updateLeadCtrl(req, res) {
  const { userId } = req.user;
  const lead = await updateLead({ id: req.params.id, userId, ...req.body });
  res.status(200).json(lead);
}

export async function deleteLeadCtrl(req, res) {
  const { userId } = req.user;
  await deleteLead({ id: req.params.id, userId });
  res.status(200).json({ message: 'Lead deleted' });
}

export async function bulkDeleteLeadsCtrl(req, res) {
  const { userId } = req.user;
  const { ids } = req.body;
  await bulkDeleteLeads({ userId, ids });
  res.status(200).json({ message: `${ids.length} lead(s) deleted` });
}

export async function exportLeadsCsvCtrl(req, res) {
  const { userId } = req.user;
  const {
    stage, priority, source, search, sort, order,
  } = req.query;
  const csv = await exportLeadsCsv({
    userId, stage, priority, source, search, sort, order,
  });
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
  res.status(200).send(csv);
}

export default {
  listLeadsCtrl,
  createLeadCtrl,
  getLeadCtrl,
  updateLeadCtrl,
  deleteLeadCtrl,
  bulkDeleteLeadsCtrl,
  exportLeadsCsvCtrl,
};
