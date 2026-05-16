import Follower from '../models/Follower.js';


export const followUser = async (req, res) => {
  try {
    const { followerId } = req.body;
    const followingId = req.params.userId;

    if (followerId === followingId) {
      return res.status(400).json({ message: 'Apne aap ko follow nahi kar sakte' });
    }

    const follow = await Follower.create({ follower: followerId, following: followingId });
    res.status(201).json({ message: 'Followed', follow });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already following' });
    res.status(500).json({ message: err.message });
  }
};


export const unfollowUser = async (req, res) => {
  try {
    const { followerId } = req.body;
    const followingId = req.params.userId;

    await Follower.findOneAndDelete({ follower: followerId, following: followingId });
    res.status(200).json({ message: 'Unfollowed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getFollowers = async (req, res) => {
  try {
    const followers = await Follower.find({ following: req.params.userId })
      .populate('follower', 'username avatar');

    res.status(200).json(followers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getFollowing = async (req, res) => {
  try {
    const following = await Follower.find({ follower: req.params.userId })
      .populate('following', 'username avatar');

    res.status(200).json(following);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};