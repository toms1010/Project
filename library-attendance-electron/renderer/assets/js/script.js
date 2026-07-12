const { api } = window;

let currentUser = null;
let currentView = 'dashboard';
let chartInstances = {};

const app = document.getElementById('app');
const pageTitle = document.getElementById('pageTitle');
const userName = document.getElementById('userName');

// --- Navigation ---
document.querySelectorAll('.nav-link[data-view]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const view = link.dataset.view;
    navigateTo(view);
    document.querySelectorAll('.nav-link[data-view]').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    if (window.innerWidth <= 768) {
      document.querySelector('.sidebar').classList.remove('open');
    }
  });
});

document.getElementById('logoutBtn').addEventListener('click', async (e) => {
  e.preventDefault();
  const confirm = await Swal.fire({ title: 'Logout?', icon: 'question', showCancelButton: true });
  if (confirm.isConfirmed) {
    await api.logout();
    currentUser = null;
    location.reload();
  }
});

document.getElementById('refreshBtn').addEventListener('click', () => {
  loadView(currentView);
});

// --- Router ---
function navigateTo(view, params = {}) {
  currentView = view;
  loadView(view, params);
  const titles = {
    'dashboard': 'Dashboard',
    'books/list': 'Books',
    'books/add': 'Add Book',
    'books/edit': 'Edit Book',
    'members/list': 'Members',
    'members/add': 'Add Member',
    'members/edit': 'Edit Member',
    'borrowing/borrow': 'Borrow Book',
    'borrowing/transactions': 'Transactions',
    'reports': 'Reports',
    'backup': 'Backup & Restore'
  };
  pageTitle.textContent = titles[view] || view;
  document.querySelectorAll('.nav-link[data-view]').forEach(l => {
    l.classList.toggle('active', l.dataset.view === view);
  });
}

function loadView(view, params = {}) {
  app.innerHTML = `<div class="d-flex justify-content-center align-items-center" style="min-height:300px;">
    <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>
  </div>`;
  fetch(`views/${view}.html`)
    .then(res => {
      if (!res.ok) throw new Error('View not found');
      return res.text();
    })
    .then(html => {
      app.innerHTML = html;
      initView(view, params);
    })
    .catch(() => {
      app.innerHTML = '<div class="alert alert-danger">Failed to load page.</div>';
    });
}

// --- View Initializers ---
function initView(view, params) {
  switch (view) {
    case 'dashboard': initDashboard(); break;
    case 'books/list': initBookList(); break;
    case 'books/add': initBookForm('add'); break;
    case 'books/edit': initBookForm('edit', params.id); break;
    case 'members/list': initMemberList(); break;
    case 'members/add': initMemberForm('add'); break;
    case 'members/edit': initMemberForm('edit', params.id); break;
    case 'borrowing/borrow': initBorrowForm(); break;
    case 'borrowing/transactions': initTransactions(); break;
    case 'reports': initReports(); break;
    case 'backup': initBackup(); break;
    default: break;
  }
}

// ================= DASHBOARD =================
async function initDashboard() {
  try {
    const stats = await api.getDashboardStats();
    document.getElementById('totalBooks').textContent = stats.totalBooks || 0;
    document.getElementById('totalMembers').textContent = stats.totalMembers || 0;
    document.getElementById('activeBorrows').textContent = stats.activeBorrows || 0;
    document.getElementById('overdue').textContent = stats.overdue || 0;
  } catch (e) { console.error(e); }

  // Monthly trend chart
  try {
    const trend = await api.getMonthlyTrend();
    const ctx = document.getElementById('trendChart').getContext('2d');
    if (chartInstances.trend) chartInstances.trend.destroy();
    chartInstances.trend = new Chart(ctx, {
      type: 'line',
      data: {
        labels: trend.map(t => t.month),
        datasets: [
          { label: 'Total', data: trend.map(t => t.total), borderColor: '#4e73df', fill: false },
          { label: 'Returned', data: trend.map(t => t.returned), borderColor: '#1cc88a', fill: false },
          { label: 'Overdue', data: trend.map(t => t.overdue), borderColor: '#e74a3b', fill: false }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  } catch (e) { console.error(e); }

  // Popular books
  try {
    const popular = await api.getPopularBooks();
    const popList = document.getElementById('popularBooks');
    if (popList) {
      popList.innerHTML = popular.map(b => `
        <li class="list-group-item d-flex justify-content-between align-items-center">
          ${b.title} (${b.author})
          <span class="badge bg-primary rounded-pill">${b.borrow_count}</span>
        </li>
      `).join('');
    }
  } catch (e) { console.error(e); }

  // Category chart
  try {
    const categories = await api.getBooksByCategory();
    const catCtx = document.getElementById('categoryChart').getContext('2d');
    if (chartInstances.category) chartInstances.category.destroy();
    chartInstances.category = new Chart(catCtx, {
      type: 'doughnut',
      data: {
        labels: categories.map(c => c.category),
        datasets: [{ data: categories.map(c => c.total_books), backgroundColor: ['#4e73df','#1cc88a','#36b9cc','#f6c23e','#e74a3b','#858796','#6f42c1'] }]
      }
    });
  } catch (e) { console.error(e); }
}

// ================= BOOKS =================
async function initBookList() {
  try {
    const books = await api.getBooks();
    const table = document.getElementById('bookTable');
    if (!table) return;
    if ($.fn.DataTable.isDataTable(table)) $(table).DataTable().destroy();
    $(table).DataTable({
      data: books,
      columns: [
        { data: 'title', title: 'Title' },
        { data: 'author_name', title: 'Author' },
        { data: 'category_name', title: 'Category' },
        { data: 'isbn', title: 'ISBN' },
        { data: 'available_copies', title: 'Available' },
        { data: 'total_copies', title: 'Total' },
        {
          data: 'id',
          title: 'Actions',
          render: (id) => `
            <button class="btn btn-sm btn-outline-primary" onclick="editBook(${id})"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteBook(${id})"><i class="bi bi-trash"></i></button>
          `
        }
      ],
      order: [[0, 'asc']]
    });
  } catch (e) { console.error(e); }
  document.getElementById('addBookBtn')?.addEventListener('click', () => navigateTo('books/add'));
}

window.editBook = (id) => navigateTo('books/edit', { id });
window.deleteBook = async (id) => {
  const confirm = await Swal.fire({ title: 'Delete book?', text: 'This cannot be undone.', icon: 'warning', showCancelButton: true });
  if (confirm.isConfirmed) {
    await api.deleteBook(id);
    Swal.fire('Deleted', 'Book removed', 'success');
    navigateTo('books/list');
  }
};

async function initBookForm(mode, id = null) {
  // Populate author and category dropdowns
  const authorSelect = document.getElementById('author_id');
  const categorySelect = document.getElementById('category_id');
  if (authorSelect) {
    try {
      const authors = await api.getAuthors();
      authorSelect.innerHTML = authors.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    } catch (e) { console.error(e); }
  }
  if (categorySelect) {
    try {
      const categories = await api.getCategories();
      categorySelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (e) { console.error(e); }
  }

  let book = {};
  if (mode === 'edit' && id) {
    try {
      book = await api.getBook(id);
      if (book) {
        document.getElementById('title').value = book.title || '';
        document.getElementById('author_id').value = book.author_id || '';
        document.getElementById('category_id').value = book.category_id || '';
        document.getElementById('isbn').value = book.isbn || '';
        document.getElementById('publication_year').value = book.publication_year || '';
        document.getElementById('publisher').value = book.publisher || '';
        document.getElementById('total_copies').value = book.total_copies || 1;
        document.getElementById('available_copies').value = book.available_copies || 1;
        document.getElementById('location').value = book.location || '';
        document.getElementById('description').value = book.description || '';
      }
    } catch (e) { console.error(e); }
  }

  const form = document.getElementById('bookForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      title: document.getElementById('title').value.trim(),
      author_id: parseInt(document.getElementById('author_id').value),
      category_id: parseInt(document.getElementById('category_id').value),
      isbn: document.getElementById('isbn').value.trim(),
      publication_year: document.getElementById('publication_year').value,
      publisher: document.getElementById('publisher').value.trim(),
      total_copies: parseInt(document.getElementById('total_copies').value) || 1,
      available_copies: parseInt(document.getElementById('available_copies').value) || 1,
      location: document.getElementById('location').value.trim(),
      description: document.getElementById('description').value.trim()
    };
    try {
      if (mode === 'add') {
        await api.addBook(data);
        Swal.fire('Success', 'Book added', 'success');
      } else {
        await api.updateBook(id, data);
        Swal.fire('Success', 'Book updated', 'success');
      }
      navigateTo('books/list');
    } catch (err) {
      Swal.fire('Error', err.message || 'Something went wrong', 'error');
    }
  });
  document.getElementById('cancelBtn')?.addEventListener('click', () => navigateTo('books/list'));
}

// ================= MEMBERS =================
async function initMemberList() {
  try {
    const members = await api.getMembers();
    const table = document.getElementById('memberTable');
    if (!table) return;
    if ($.fn.DataTable.isDataTable(table)) $(table).DataTable().destroy();
    $(table).DataTable({
      data: members,
      columns: [
        { data: 'member_id', title: 'ID' },
        { data: 'first_name', title: 'First Name' },
        { data: 'last_name', title: 'Last Name' },
        { data: 'email', title: 'Email' },
        { data: 'status', title: 'Status', render: (s) => `<span class="badge ${s==='active'?'bg-success':'bg-secondary'}">${s}</span>` },
        {
          data: 'id',
          title: 'Actions',
          render: (id) => `
            <button class="btn btn-sm btn-outline-primary" onclick="editMember(${id})"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteMember(${id})"><i class="bi bi-trash"></i></button>
          `
        }
      ],
      order: [[1, 'asc']]
    });
  } catch (e) { console.error(e); }
  document.getElementById('addMemberBtn')?.addEventListener('click', () => navigateTo('members/add'));
}

window.editMember = (id) => navigateTo('members/edit', { id });
window.deleteMember = async (id) => {
  const confirm = await Swal.fire({ title: 'Delete member?', text: 'This cannot be undone.', icon: 'warning', showCancelButton: true });
  if (confirm.isConfirmed) {
    await api.deleteMember(id);
    Swal.fire('Deleted', 'Member removed', 'success');
    navigateTo('members/list');
  }
};

async function initMemberForm(mode, id = null) {
  let member = {};
  if (mode === 'edit' && id) {
    try {
      member = await api.getMember(id);
      if (member) {
        document.getElementById('member_id').value = member.member_id || '';
        document.getElementById('first_name').value = member.first_name || '';
        document.getElementById('last_name').value = member.last_name || '';
        document.getElementById('email').value = member.email || '';
        document.getElementById('phone').value = member.phone || '';
        document.getElementById('address').value = member.address || '';
        document.getElementById('membership_date').value = member.membership_date || '';
        document.getElementById('expiry_date').value = member.expiry_date || '';
        document.getElementById('status').value = member.status || 'active';
        document.getElementById('birth_date').value = member.birth_date || '';
      }
    } catch (e) { console.error(e); }
  }
  const form = document.getElementById('memberForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      member_id: document.getElementById('member_id').value.trim(),
      first_name: document.getElementById('first_name').value.trim(),
      last_name: document.getElementById('last_name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      membership_date: document.getElementById('membership_date').value,
      expiry_date: document.getElementById('expiry_date').value,
      status: document.getElementById('status').value,
      birth_date: document.getElementById('birth_date').value
    };
    try {
      if (mode === 'add') {
        await api.addMember(data);
        Swal.fire('Success', 'Member added', 'success');
      } else {
        await api.updateMember(id, data);
        Swal.fire('Success', 'Member updated', 'success');
      }
      navigateTo('members/list');
    } catch (err) {
      Swal.fire('Error', err.message || 'Something went wrong', 'error');
    }
  });
  document.getElementById('cancelBtn')?.addEventListener('click', () => navigateTo('members/list'));
}

// ================= BORROWING =================
async function initBorrowForm() {
  try {
    const members = await api.getMembers();
    const books = await api.getBooks();
    const memberSelect = document.getElementById('member_id');
    const bookSelect = document.getElementById('book_id');
    if (memberSelect) {
      memberSelect.innerHTML = members.map(m => `<option value="${m.id}">${m.member_id} - ${m.first_name} ${m.last_name}</option>`).join('');
    }
    if (bookSelect) {
      const availableBooks = books.filter(b => b.available_copies > 0);
      bookSelect.innerHTML = availableBooks.map(b => `<option value="${b.id}">${b.title} (${b.available_copies} available)</option>`).join('');
    }
  } catch (e) { console.error(e); }

  const form = document.getElementById('borrowForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const memberId = parseInt(document.getElementById('member_id').value);
    const bookId = parseInt(document.getElementById('book_id').value);
    const dueDate = document.getElementById('due_date').value;
    if (!memberId || !bookId || !dueDate) {
      Swal.fire('Error', 'Please fill all fields', 'error');
      return;
    }
    try {
      await api.borrowBook(memberId, bookId, dueDate);
      Swal.fire('Success', 'Book borrowed', 'success');
      navigateTo('borrowing/transactions');
    } catch (err) {
      Swal.fire('Error', err.message || 'Something went wrong', 'error');
    }
  });
}

async function initTransactions() {
  const statusFilter = document.getElementById('filterStatus')?.value || '';
  const filters = {};
  if (statusFilter) filters.status = statusFilter;
  try {
    const data = await api.getTransactions(filters);
    const table = document.getElementById('transactionTable');
    if (!table) return;
    if ($.fn.DataTable.isDataTable(table)) $(table).DataTable().destroy();
    $(table).DataTable({
      data: data,
      columns: [
        { data: 'borrow_date', title: 'Borrow Date' },
        { data: 'member_name', title: 'Member' },
        { data: 'book_title', title: 'Book' },
        { data: 'author_name', title: 'Author' },
        { data: 'due_date', title: 'Due Date' },
        { 
          data: 'status', 
          title: 'Status', 
          render: (s) => `<span class="badge ${s==='returned'?'bg-success':s==='overdue'?'bg-danger':'bg-warning'}">${s}</span>` 
        },
        { data: 'fine', title: 'Fine' },
        {
          data: 'id',
          title: 'Return',
          render: (id, _, row) => {
            if (row.status === 'borrowed') {
              return `<button class="btn btn-sm btn-success" onclick="returnBook(${id})"><i class="bi bi-check2"></i> Return</button>`;
            }
            return '';
          }
        }
      ],
      order: [[0, 'desc']]
    });
  } catch (e) { console.error(e); }

  document.getElementById('filterBtn')?.addEventListener('click', () => initTransactions());
}

window.returnBook = async (borrowId) => {
  const confirm = await Swal.fire({ title: 'Return this book?', icon: 'question', showCancelButton: true });
  if (confirm.isConfirmed) {
    await api.returnBook(borrowId);
    Swal.fire('Returned', 'Book returned successfully', 'success');
    initTransactions();
  }
};

// ================= REPORTS =================
async function initReports() {
  try {
    const overdue = await api.getOverdue();
    const list = document.getElementById('overdueList');
    if (list) {
      if (overdue.length === 0) {
        list.innerHTML = '<tr><td colspan="5" class="text-center">No overdue books</td></tr>';
      } else {
        list.innerHTML = overdue.map(o => `
          <tr>
            <td>${o.member_name}</td>
            <td>${o.book_title}</td>
            <td>${o.borrow_date}</td>
            <td>${o.due_date}</td>
            <td><span class="badge bg-danger">${o.days_overdue} days</span></td>
          </tr>
        `).join('');
      }
    }
  } catch (e) { console.error(e); }
}

// ================= BACKUP =================
function initBackup() {
  document.getElementById('backupBtn')?.addEventListener('click', async () => {
    try {
      const file = await api.backupDatabase();
      Swal.fire('Backup Created', `Saved to ${file}`, 'success');
    } catch (e) {
      Swal.fire('Error', e.message, 'error');
    }
  });

  document.getElementById('restoreBtn')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.sql';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      // Electron adds a 'path' property to the file object
      const filePath = file.path;
      if (!filePath) {
        Swal.fire('Error', 'File path not available. Please use a file from the local filesystem.', 'error');
        return;
      }
      const confirm = await Swal.fire({
        title: 'Restore Database?',
        text: 'This will overwrite the current database. Continue?',
        icon: 'warning',
        showCancelButton: true
      });
      if (confirm.isConfirmed) {
        try {
          await api.restoreDatabase(filePath);
          Swal.fire('Restored', 'Database restored. Restart the app to apply.', 'success');
        } catch (err) {
          Swal.fire('Error', err.message, 'error');
        }
      }
    };
    input.click();
  });
}

// ================= INIT =================
api.getCurrentUser().then(user => {
  if (user) {
    currentUser = user;
    userName.textContent = user.username || 'Admin';
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
    });
    navigateTo('dashboard');
  } else {
    loadView('auth/login');
  }
});

// Fix login view – we need to handle it separately if not logged in
// We'll override the initView for login
const originalInitView = initView;
initView = function(view, params) {
  if (view === 'auth/login') {
    initLogin();
    return;
  }
  originalInitView(view, params);
};

function initLogin() {
  const form = document.getElementById('loginForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const result = await api.login(username, password);
    if (result.success) {
      currentUser = result.user;
      userName.textContent = currentUser.username;
      Swal.fire('Success', 'Login successful', 'success');
      navigateTo('dashboard');
    } else {
      Swal.fire('Error', result.message, 'error');
    }
  });
}