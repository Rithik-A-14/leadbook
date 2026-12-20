import {
  listContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
} from './contacts.service.js';

export async function listContactsCtrl(req, res) {
  const { userId } = req.user;
  const { search, tags, favorite } = req.query;
  const result = await listContacts({
    userId, search, tags, favorite,
  });
  res.status(200).json(result);
}

export async function createContactCtrl(req, res) {
  const { userId } = req.user;
  const contact = await createContact({ userId, ...req.body });
  res.status(201).json(contact);
}

export async function getContactCtrl(req, res) {
  const { userId } = req.user;
  const contact = await getContact({ id: req.params.id, userId });
  res.status(200).json(contact);
}

export async function updateContactCtrl(req, res) {
  const { userId } = req.user;
  const contact = await updateContact({ id: req.params.id, userId, ...req.body });
  res.status(200).json(contact);
}

export async function deleteContactCtrl(req, res) {
  const { userId } = req.user;
  await deleteContact({ id: req.params.id, userId });
  res.status(200).json({ message: 'Contact deleted' });
}

export default {
  listContactsCtrl,
  createContactCtrl,
  getContactCtrl,
  updateContactCtrl,
  deleteContactCtrl,
};
