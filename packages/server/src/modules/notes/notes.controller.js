import {
  listNotes,
  createNote,
  getNote,
  updateNote,
  deleteNote,
} from './notes.service.js';

export async function listNotesCtrl(req, res) {
  const { userId } = req.user;
  const { leadId, search, pinned } = req.query;
  const result = await listNotes({ userId, leadId, search, pinned });
  res.status(200).json(result);
}

export async function createNoteCtrl(req, res) {
  const { userId } = req.user;
  const note = await createNote({ userId, ...req.body });
  res.status(201).json(note);
}

export async function getNoteCtrl(req, res) {
  const { userId } = req.user;
  const note = await getNote({ id: req.params.id, userId });
  res.status(200).json(note);
}

export async function updateNoteCtrl(req, res) {
  const { userId } = req.user;
  const note = await updateNote({ id: req.params.id, userId, ...req.body });
  res.status(200).json(note);
}

export async function deleteNoteCtrl(req, res) {
  const { userId } = req.user;
  await deleteNote({ id: req.params.id, userId });
  res.status(200).json({ message: 'Note deleted' });
}

export default {
  listNotesCtrl,
  createNoteCtrl,
  getNoteCtrl,
  updateNoteCtrl,
  deleteNoteCtrl,
};
