import {
  listNotes,
  createNote,
  getNote,
  updateNote,
  deleteNote,
} from './notes.service.js';

export async function listNotesCtrl(req, res) {
  const userId = req.user.id;
  const { leadId, search, pinned } = req.query;
  const result = await listNotes({ userId, leadId, search, pinned });
  res.status(200).json(result);
}

export async function createNoteCtrl(req, res) {
  const userId = req.user.id;
  const note = await createNote({ ...req.body, userId });
  res.status(201).json(note);
}

export async function getNoteCtrl(req, res) {
  const userId = req.user.id;
  const note = await getNote({ id: req.params.id, userId });
  res.status(200).json(note);
}

export async function updateNoteCtrl(req, res) {
  const userId = req.user.id;
  const note = await updateNote({ ...req.body, id: req.params.id, userId });
  res.status(200).json(note);
}

export async function deleteNoteCtrl(req, res) {
  const userId = req.user.id;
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
