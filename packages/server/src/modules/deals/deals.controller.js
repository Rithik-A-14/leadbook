import {
  listDeals,
  createDeal,
  updateDeal,
  getPipeline,
  reorderDeals,
} from './deals.service.js';

export async function listDealsCtrl(req, res) {
  const deals = await listDeals({ userId: req.user.id });
  res.status(200).json(deals);
}

export async function createDealCtrl(req, res) {
  const { lead_id: leadId, stage, order, value } = req.body;
  const deal = await createDeal({ userId: req.user.id, leadId, stage, order, value });
  res.status(201).json(deal);
}

export async function updateDealCtrl(req, res) {
  const deal = await updateDeal({
    dealId: req.params.id,
    userId: req.user.id,
    ...req.body,
  });
  res.status(200).json(deal);
}

export async function getPipelineCtrl(req, res) {
  const pipeline = await getPipeline({ userId: req.user.id });
  res.status(200).json(pipeline);
}

export async function reorderDealsCtrl(req, res) {
  const result = await reorderDeals({ userId: req.user.id, updates: req.body.updates });
  res.status(200).json(result);
}

export default {
  listDealsCtrl,
  createDealCtrl,
  updateDealCtrl,
  getPipelineCtrl,
  reorderDealsCtrl,
};
