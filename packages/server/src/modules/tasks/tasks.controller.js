import {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
} from './tasks.service.js';

export async function getTasksCtrl(req, res) {
  const userId = req.user.id;
  const { leadId, status, priority, completed } = req.query;
  const tasks = await listTasks({ userId, leadId, status, priority, completed });

  const byStatus = {};
  for (const task of tasks) {
    if (!byStatus[task.status]) byStatus[task.status] = [];
    byStatus[task.status].push(task);
  }

  res.status(200).json({ tasks, byStatus });
}

export async function createTaskCtrl(req, res) {
  const { due_date: dueDate, ...rest } = req.body;
  const task = await createTask({ userId: req.user.id, dueDate, ...rest });
  res.status(201).json(task);
}

export async function updateTaskCtrl(req, res) {
  const task = await updateTask({
    taskId: req.params.id,
    userId: req.user.id,
    updates: req.body,
  });
  res.status(200).json(task);
}

export async function deleteTaskCtrl(req, res) {
  await deleteTask({ taskId: req.params.id, userId: req.user.id });
  res.status(200).json({ message: 'Task deleted' });
}

export async function getStatsCtrl(req, res) {
  const stats = await getTaskStats({ userId: req.user.id });
  res.status(200).json(stats);
}

export default {
  getTasksCtrl,
  createTaskCtrl,
  updateTaskCtrl,
  deleteTaskCtrl,
  getStatsCtrl,
};
