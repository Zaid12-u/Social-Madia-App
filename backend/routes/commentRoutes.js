import express from 'express';
import {
  addComment,
  getComments,
  deleteComment
} from '../controllers/commentController.js';

const router = express.Router();

router.post('/:postId', addComment);
router.get('/:postId', getComments);
router.delete('/:id', deleteComment);

export default router;