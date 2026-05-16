const API = 'http://localhost:3000/api';
let currentUser = null;


function showToast(msg) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}


function showRegister() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'block';
}

function showLogin() {
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'block';
}

// ========== REGISTER ==========
async function register() {
  const username = document.getElementById('regUsername').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value.trim();

  if (!username || !email || !password) return showToast('Sab fields bharo!');

  try {
    const res  = await fetch(`${API}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message);

    showToast('Account ban gaya! Login karo');
    showLogin();
  } catch (err) {
    showToast('Server error!');
  }
}


async function login() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();

  if (!email || !password) return showToast('Sab fields bharo!');

  try {
    const res  = await fetch(`${API}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message);

    currentUser = data.user;
    localStorage.setItem('user', JSON.stringify(currentUser));

    showToast(`Welcome ${currentUser.username}!`);
    showFeed();
  } catch (err) {
    showToast('Server error!');
  }
}


function logout() {
  currentUser = null;
  localStorage.removeItem('user');
  localStorage.removeItem('viewUserId');
  document.getElementById('feedSection').style.display = 'none';
  document.getElementById('authSection').style.display = 'flex';
  showToast('Logout ho gaye!');
}

// ========== SHOW FEED ==========
function showFeed() {
  document.getElementById('authSection').style.display = 'none';
  document.getElementById('feedSection').style.display = 'block';
  document.getElementById('navUsername').innerText = currentUser.username;
  loadPosts();
}


function goToProfile() {
  localStorage.removeItem('viewUserId');
  window.location.href = 'profile.html';
}


function viewProfile(userId) {
  localStorage.setItem('viewUserId', userId);
  window.location.href = 'profile.html';
}


async function createPost() {
  const content = document.getElementById('postContent').value.trim();
  if (!content) return showToast('Kuch likho pehle!');

  try {
    const res  = await fetch(`${API}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser._id, content })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message);

    document.getElementById('postContent').value = '';
    showToast('Post ho gai!');
    loadPosts();
  } catch (err) {
    showToast('Server error!');
  }
}


async function loadPosts() {
  const container = document.getElementById('postsContainer');
  container.innerHTML = `<div class="loading"><i class="fa-solid fa-spinner"></i></div>`;

  try {
    const res   = await fetch(`${API}/posts`);
    const posts = await res.json();

    if (!posts.length) {
      container.innerHTML = `<p style="text-align:center;color:#555;margin-top:40px">Koi post nahi abhi. Pehli post karo!</p>`;
      return;
    }

    container.innerHTML = '';
    posts.forEach(post => {
      container.appendChild(createPostCard(post));
    });
  } catch (err) {
    container.innerHTML = `<p style="text-align:center;color:#dc2626">Posts load nahi huin!</p>`;
  }
}


function createPostCard(post) {
  const isLiked = post.likes.includes(currentUser._id);
  const isOwner = post.user._id === currentUser._id;
  const timeAgo = getTimeAgo(post.createdAt);

  const card = document.createElement('div');
  card.className = 'post-card';
  card.id = `post-${post._id}`;

  card.innerHTML = `
    <div class="post-header">
      <div class="post-user">
        <div class="post-avatar"><i class="fa-solid fa-user"></i></div>
        <div>
          <div class="post-username" onclick="viewProfile('${post.user._id}')" style="cursor:pointer">@${post.user.username}</div>
          <div class="post-time">${timeAgo}</div>
        </div>
      </div>
      ${isOwner ? `<button class="post-delete" onclick="deletePost('${post._id}')"><i class="fa-solid fa-trash"></i></button>` : ''}
    </div>

    <div class="post-content">${post.content}</div>

    <div class="post-actions">
      <button class="btn-action ${isLiked ? 'liked' : ''}" id="like-btn-${post._id}" onclick="likePost('${post._id}')">
        <i class="fa-${isLiked ? 'solid' : 'regular'} fa-heart"></i>
        <span id="like-count-${post._id}">${post.likes.length}</span>
      </button>
      <button class="btn-action comment-btn" onclick="toggleComments('${post._id}')">
        <i class="fa-regular fa-comment"></i> Comments
      </button>
    </div>

    <div class="comments-section" id="comments-${post._id}">
      <div class="comment-input-row">
        <input type="text" id="comment-input-${post._id}" placeholder="Comment likho...">
        <button class="btn-comment-submit" onclick="addComment('${post._id}')">
          <i class="fa-solid fa-paper-plane"></i>
        </button>
      </div>
      <div id="comments-list-${post._id}"></div>
    </div>
  `;

  return card;
}

// ========== LIKE POST ==========
async function likePost(postId) {
  try {
    const res  = await fetch(`${API}/posts/${postId}/like`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser._id })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message);

    const btn   = document.getElementById(`like-btn-${postId}`);
    const count = document.getElementById(`like-count-${postId}`);
    const liked = data.message === 'Liked';

    btn.className = `btn-action ${liked ? 'liked' : ''}`;
    btn.querySelector('i').className = `fa-${liked ? 'solid' : 'regular'} fa-heart`;
    count.innerText = data.post.likes.length;
  } catch (err) {
    showToast('Server error!');
  }
}


async function deletePost(postId) {
  if (!confirm('Post delete karna hai?')) return;

  try {
    const res = await fetch(`${API}/posts/${postId}`, { method: 'DELETE' });
    if (!res.ok) return showToast('Delete nahi hua!');

    document.getElementById(`post-${postId}`).remove();
    showToast('Post delete ho gai!');
  } catch (err) {
    showToast('Server error!');
  }
}


function toggleComments(postId) {
  const section = document.getElementById(`comments-${postId}`);
  const isOpen  = section.classList.contains('open');

  if (isOpen) {
    section.classList.remove('open');
  } else {
    section.classList.add('open');
    loadComments(postId);
  }
}


async function loadComments(postId) {
  const list = document.getElementById(`comments-list-${postId}`);
  list.innerHTML = `<div style="color:#555;font-size:13px;padding:8px">Loading...</div>`;

  try {
    const res      = await fetch(`${API}/comments/${postId}`);
    const comments = await res.json();

    if (!comments.length) {
      list.innerHTML = `<p style="color:#555;font-size:13px;padding:8px">Koi comment nahi abhi!</p>`;
      return;
    }

    list.innerHTML = '';
    comments.forEach(c => {
      list.innerHTML += `
        <div class="comment-item">
          <div class="comment-avatar"><i class="fa-solid fa-user"></i></div>
          <div class="comment-body">
            <strong>@${c.user.username}</strong>
            <p>${c.content}</p>
          </div>
        </div>
      `;
    });
  } catch (err) {
    list.innerHTML = `<p style="color:#dc2626;font-size:13px">Comments load nahi hue!</p>`;
  }
}

async function addComment(postId) {
  const input   = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return showToast('Comment likho!');

  try {
    const res  = await fetch(`${API}/comments/${postId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser._id, content })
    });
    const data = await res.json();

    if (!res.ok) return showToast(data.message);

    input.value = '';
    loadComments(postId);
    showToast('Comment ho gai!');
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
  if (saved) {
    currentUser = JSON.parse(saved);
    showFeed();
  }
};