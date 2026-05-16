const API = 'http://localhost:3000/api';
let currentUser  = null;
let profileUserId = null;


function showToast(msg) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}


function logout() {
  localStorage.removeItem('user');
  localStorage.removeItem('viewUserId');
  window.location.href = 'index.html';
}


function toggleEdit() {
  const form    = document.getElementById('editForm');
  const chevron = document.getElementById('editChevron');
  const isOpen  = form.style.display === 'block';
  form.style.display      = isOpen ? 'none' : 'block';
  chevron.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
}


async function loadProfile() {
  try {
    const res  = await fetch(`${API}/users/${currentUser._id}`);
    const user = await res.json();

    document.getElementById('profileUsername').innerText = '@' + user.username;
    document.getElementById('profileEmail').innerText    = user.email;
    document.getElementById('profileBio').innerText      = user.bio || 'No bio yet';
    document.getElementById('navUsername').innerText     = user.username;

    document.getElementById('editUsername').value = user.username;
    document.getElementById('editBio').value      = user.bio || '';

    loadFollowStats(currentUser._id);
    loadMyPosts(currentUser._id, true);
  } catch (err) {
    showToast('Profile load nahi hua!');
  }
}


async function loadOtherProfile(userId) {
  try {
    const res  = await fetch(`${API}/users/${userId}`);
    const user = await res.json();

    document.getElementById('profileUsername').innerText = '@' + user.username;
    document.getElementById('profileEmail').innerText    = user.email;
    document.getElementById('profileBio').innerText      = user.bio || 'No bio yet';
    document.getElementById('navUsername').innerText     = currentUser.username;

    // Edit card hide karo
    document.querySelector('.edit-card').style.display = 'none';

    addFollowButton(userId);
    loadFollowStats(userId);
    loadMyPosts(userId, false);
  } catch (err) {
    showToast('Profile load nahi hua!');
  }
}

// ========== FOLLOW BUTTON ==========
async function addFollowButton(userId) {
  const profileTop = document.querySelector('.profile-top');

  const res       = await fetch(`${API}/followers/${userId}/followers`);
  const followers = await res.json();
  const isFollowing = followers.some(f => f.follower._id === currentUser._id);

  const btn = document.createElement('button');
  btn.id        = 'followBtn';
  btn.className = isFollowing ? 'btn-primary btn-unfollow' : 'btn-primary btn-follow';
  btn.innerHTML = isFollowing
    ? '<i class="fa-solid fa-user-minus"></i> Unfollow'
    : '<i class="fa-solid fa-user-plus"></i> Follow';
  btn.onclick = () => toggleFollow(userId, isFollowing);

  profileTop.appendChild(btn);
}


async function toggleFollow(userId, isFollowing) {
  try {
    if (isFollowing) {
      await fetch(`${API}/followers/${userId}/unfollow`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followerId: currentUser._id })
      });
      showToast('Unfollow ho gaya!');
    } else {
      await fetch(`${API}/followers/${userId}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followerId: currentUser._id })
      });
      showToast('Follow ho gaya!');
    }

    loadFollowStats(userId);

    const nowFollowing = !isFollowing;
    const btn = document.getElementById('followBtn');
    btn.className = nowFollowing ? 'btn-primary btn-unfollow' : 'btn-primary btn-follow';
    btn.innerHTML = nowFollowing
      ? '<i class="fa-solid fa-user-minus"></i> Unfollow'
      : '<i class="fa-solid fa-user-plus"></i> Follow';
    btn.onclick = () => toggleFollow(userId, nowFollowing);
  } catch (err) {
    showToast('Server error!');
  }
}


async function loadFollowStats(userId) {
  try {
    const [followersRes, followingRes] = await Promise.all([
      fetch(`${API}/followers/${userId}/followers`),
      fetch(`${API}/followers/${userId}/following`)
    ]);

    const followers = await followersRes.json();
    const following = await followingRes.json();

    document.getElementById('followersCount').innerText = followers.length;
    document.getElementById('followingCount').innerText = following.length;
  } catch (err) {
    console.log('Stats error:', err);
  }
}

async function updateProfile() {
  const username = document.getElementById('editUsername').value.trim();
  const bio      = document.getElementById('editBio').value.trim();

  if (!username) return showToast('Username khali nahi ho sakta!');

  try {
    const res  = await fetch(`${API}/users/${currentUser._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, bio })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message);

    currentUser.username = data.user.username;
    localStorage.setItem('user', JSON.stringify(currentUser));

    showToast('Profile update ho gaya!');
    loadProfile();
    toggleEdit();
  } catch (err) {
    showToast('Server error!');
  }
}


async function loadMyPosts(userId, isOwner) {
  const container = document.getElementById('myPostsContainer');
  container.innerHTML = `<div class="loading"><i class="fa-solid fa-spinner"></i></div>`;

  try {
    const res   = await fetch(`${API}/posts`);
    const posts = await res.json();

    const userPosts = posts.filter(p => p.user._id === userId);
    document.getElementById('postsCount').innerText = userPosts.length;

    if (!userPosts.length) {
      container.innerHTML = `<p style="text-align:center;color:#555;margin-top:30px">Koi post nahi abhi!</p>`;
      return;
    }

    container.innerHTML = '';
    userPosts.forEach(post => {
      const timeAgo = getTimeAgo(post.createdAt);
      container.innerHTML += `
        <div class="post-card" id="post-${post._id}">
          <div class="post-header">
            <div class="post-user">
              <div class="post-avatar"><i class="fa-solid fa-user"></i></div>
              <div>
                <div class="post-username">@${post.user.username}</div>
                <div class="post-time">${timeAgo}</div>
              </div>
            </div>
            ${isOwner ? `<button class="post-delete" onclick="deletePost('${post._id}')"><i class="fa-solid fa-trash"></i></button>` : ''}
          </div>
          <div class="post-content">${post.content}</div>
          <div class="post-actions">
            <button class="btn-action">
              <i class="fa-solid fa-heart"></i> ${post.likes.length}
            </button>
          </div>
        </div>
      `;
    });
  } catch (err) {
    container.innerHTML = `<p style="text-align:center;color:#dc2626">Posts load nahi hue!</p>`;
  }
}


async function deletePost(postId) {
  if (!confirm('Post delete karna hai?')) return;

  try {
    const res = await fetch(`${API}/posts/${postId}`, { method: 'DELETE' });
    if (!res.ok) return showToast('Delete nahi hua!');

    document.getElementById(`post-${postId}`).remove();
    showToast('Post delete ho gai!');

    const count = document.getElementById('postsCount');
    count.innerText = parseInt(count.innerText) - 1;
  } catch (err) {
    showToast('Server error!');
  }
}

function getTimeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60)    return `${diff}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}


window.onload = () => {
  const saved = localStorage.getItem('user');
  if (!saved) {
    window.location.href = 'index.html';
    return;
  }

  currentUser = JSON.parse(saved);

  const viewUserId = localStorage.getItem('viewUserId');
  if (viewUserId && viewUserId !== currentUser._id) {
    loadOtherProfile(viewUserId);
  } else {
    localStorage.removeItem('viewUserId');
    loadProfile();
  }
};