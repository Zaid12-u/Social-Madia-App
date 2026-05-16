import express from 'express';
import {
  createPost,
  getAllPosts,
  getPost,
  deletePost,
  likePost
} from '../controllers/postController.js';

const router = express.Router();

router.post('/', createPost);
router.get('/', getAllPosts);
router.get('/:id', getPost);
router.delete('/:id', deletePost);
router.put('/:id/like', likePost);

export default router;