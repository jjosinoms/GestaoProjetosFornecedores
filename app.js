// Data Storage (In-Memory)
let projects = [];
let suppliers = [];
let currentEditingProject = null;
let currentEditingSupplier = null;
let confirmCallback = null;

// Initialize with example data
function initializeExampleData() {
  suppliers = [
    {
      id: 1730154420101,
      name: "WebDesign Pro",
      contactName: "Maria Silva",
      email: "maria@webdesignpro.com.br",
      phone: "(21) 98765-4321",
      category: "Services",
      notes: "Especializada em UX/UI e design responsivo",
      active: true,
      createdAt: "2025-09-15T11:00:00"
    },
    {
      id: 1730154420102,
      name: "DevCode Soluções",
      contactName: "João Santos",
      email: "joao@devcode.com.br",
      phone: "(21) 97654-3210",
      category: "Services",
      notes: "Desenvolvimento front-end e back-end",
      active: true,
      createdAt: "2025-09-15T11:15:00"
    },
    {
      id: 1730154420103,
      name: "Tech Solutions BR",
      contactName: "Ana Costa",
      email: "ana@techsolutions.com.br",
      phone: "(21) 96543-2109",
      category: "Consulting",
      notes: "Consultoria em sistemas empresariais",
      active: true,
      createdAt: "2025-10-10T16:00:00"
    },
    {
      id: 1730154420104,
      name: "Marketing Digital 360",
      contactName: "Carlos Oliveira",
      email: "carlos@md360.com.br",
      phone: "(21) 95432-1098",
      category: "Services",
      notes: "Agência de marketing e publicidade digital",
      active: true,
      createdAt: "2025-08-20T10:30:00"
    }
  ];

  projects = [
    {
      id: 1730154420001,
      name: "Redesign do Site Corporativo",
      description: "Modernização completa do site institucional com novo design e responsividade",
      startDate: "2025-10-01",
      endDate: "2025-12-15",
      status: "In Progress",
      budget: "R$ 25.000,00",
      supplierIds: [1730154420101, 1730154420102],
      createdAt: "2025-10-01T10:00:00"
    },
    {
      id: 1730154420002,
      name: "Sistema de Gestão Interna",
      description: "Desenvolvimento de sistema customizado para controle de processos",
      startDate: "2025-11-01",
      endDate: "2026-03-30",
      status: "Planning",
      budget: "R$ 80.000,00",
      supplierIds: [1730154420103],
      createdAt: "2025-10-15T14:30:00"
    },
    {
      id: 1730154420003,
      name: "Campanha Marketing Digital",
      description: "Campanha publicitária em redes sociais e Google Ads",
      startDate: "2025-09-01",
      endDate: "2025-10-31",
      status: "Completed",
      budget: "R$ 15.000,00",
      supplierIds: [1730154420104],
      createdAt: "2025-09-01T09:00:00"
    }
  ];
}

// Utility Functions
function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
}

function getStatusLabel(status) {
  const labels = {
    'Planning': 'Planejamento',
    'In Progress': 'Em Andamento',
    'Completed': 'Concluído',
    'On Hold': 'Em Espera'
  };
  return labels[status] || status;
}

function getStatusClass(status) {
  const classes = {
    'Planning': 'planning',
    'In Progress': 'in-progress',
    'Completed': 'completed',
    'On Hold': 'on-hold'
  };
  return classes[status] || 'planning';
}

function getCategoryLabel(category) {
  const labels = {
    'Services': 'Serviços',
    'Materials': 'Materiais',
    'Equipment': 'Equipamentos',
    'Consulting': 'Consultoria'
  };
  return labels[category] || category;
}

// Toast Notifications
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️'
  };
  
  toast.innerHTML = `
    <div class="toast-icon">${icons[type]}</div>
    <div class="toast-message">${message}</div>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Navigation
function initializeNavigation() {
  const navButtons = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.view');
  
  navButtons.forEach(button => {
    button.addEventListener('click', () => {
      const viewName = button.dataset.view;
      
      navButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      views.forEach(view => view.classList.remove('active'));
      document.getElementById(`${viewName}-view`).classList.add('active');
      
      if (viewName === 'dashboard') {
        updateDashboard();
      } else if (viewName === 'data-management') {
        updateDataManagementStats();
      }
    });
  });
}

// Dashboard Functions
function updateDashboard() {
  // Update stat cards
  document.getElementById('total-projects').textContent = projects.length;
  document.getElementById('active-projects').textContent = 
    projects.filter(p => p.status === 'In Progress').length;
  document.getElementById('total-suppliers').textContent = suppliers.length;
  document.getElementById('active-suppliers').textContent = 
    suppliers.filter(s => s.active).length;
  
  // Update status distribution
  const statusDistribution = document.getElementById('status-distribution');
  const statusCounts = {
    'Planning': 0,
    'In Progress': 0,
    'Completed': 0,
    'On Hold': 0
  };
  
  projects.forEach(project => {
    statusCounts[project.status] = (statusCounts[project.status] || 0) + 1;
  });
  
  statusDistribution.innerHTML = Object.entries(statusCounts).map(([status, count]) => `
    <div class="status-item">
      <span class="status-item-label">${getStatusLabel(status)}</span>
      <span class="status-item-count">${count}</span>
    </div>
  `).join('');
  
  // Update recent activity
  const recentActivity = document.getElementById('recent-activity');
  const allItems = [
    ...projects.map(p => ({ ...p, type: 'project' })),
    ...suppliers.map(s => ({ ...s, type: 'supplier' }))
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  
  recentActivity.innerHTML = allItems.map(item => `
    <div class="activity-item">
      <div class="activity-title">
        ${item.type === 'project' ? '📋' : '🏢'} ${item.name}
      </div>
      <div class="activity-meta">
        ${item.type === 'project' ? 'Projeto' : 'Fornecedor'} adicionado em ${formatDate(item.createdAt)}
      </div>
    </div>
  `).join('');
  
  if (allItems.length === 0) {
    recentActivity.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center;">Nenhuma atividade recente</p>';
  }
}

// Projects Functions
function renderProjects() {
  const tbody = document.getElementById('projects-tbody');
  const emptyState = document.getElementById('projects-empty');
  const table = document.getElementById('projects-table');
  
  const searchTerm = document.getElementById('project-search').value.toLowerCase();
  const statusFilter = document.getElementById('project-status-filter').value;
  
  let filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm) || 
                         (project.description || '').toLowerCase().includes(searchTerm);
    const matchesStatus = !statusFilter || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  
  if (filteredProjects.length === 0) {
    table.style.display = 'none';
    emptyState.classList.add('visible');
  } else {
    table.style.display = 'table';
    emptyState.classList.remove('visible');
  }
  
  tbody.innerHTML = filteredProjects.map(project => {
    const projectSuppliers = suppliers.filter(s => project.supplierIds.includes(s.id));
    const supplierNames = projectSuppliers.map(s => s.name).join(', ') || 'Nenhum';
    
    return `
      <tr>
        <td><strong>${project.name}</strong><br><small style="color: var(--color-text-secondary);">${project.description || ''}</small></td>
        <td><span class="status-badge ${getStatusClass(project.status)}">${getStatusLabel(project.status)}</span></td>
        <td>${formatDate(project.startDate)}</td>
        <td>${formatDate(project.endDate)}</td>
        <td>${project.budget || '-'}</td>
        <td><small>${supplierNames}</small></td>
        <td class="actions-col">
          <button class="action-btn edit" onclick="editProject(${project.id})" title="Editar">✏️</button>
          <button class="action-btn delete" onclick="deleteProject(${project.id})" title="Excluir">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openProjectModal(project = null) {
  const modal = document.getElementById('project-modal');
  const title = document.getElementById('project-modal-title');
  const form = document.getElementById('project-form');
  
  currentEditingProject = project;
  
  if (project) {
    title.textContent = 'Editar Projeto';
    document.getElementById('project-name').value = project.name;
    document.getElementById('project-description').value = project.description || '';
    document.getElementById('project-start-date').value = project.startDate;
    document.getElementById('project-end-date').value = project.endDate;
    document.getElementById('project-status').value = project.status;
    document.getElementById('project-budget').value = project.budget || '';
  } else {
    title.textContent = 'Adicionar Projeto';
    form.reset();
  }
  
  // Render supplier checkboxes
  const supplierCheckboxes = document.getElementById('supplier-checkboxes');
  supplierCheckboxes.innerHTML = suppliers.map(supplier => `
    <label class="checkbox-label">
      <input type="checkbox" value="${supplier.id}" 
        ${project && project.supplierIds.includes(supplier.id) ? 'checked' : ''}>
      <span>${supplier.name}</span>
    </label>
  `).join('');
  
  if (suppliers.length === 0) {
    supplierCheckboxes.innerHTML = '<p style="color: var(--color-text-secondary); font-size: var(--font-size-xs);">Nenhum fornecedor cadastrado</p>';
  }
  
  modal.classList.add('active');
}

function closeProjectModal() {
  document.getElementById('project-modal').classList.remove('active');
  currentEditingProject = null;
}

function saveProject(e) {
  e.preventDefault();
  
  const name = document.getElementById('project-name').value;
  const description = document.getElementById('project-description').value;
  const startDate = document.getElementById('project-start-date').value;
  const endDate = document.getElementById('project-end-date').value;
  const status = document.getElementById('project-status').value;
  const budget = document.getElementById('project-budget').value;
  
  const checkedSuppliers = Array.from(document.querySelectorAll('#supplier-checkboxes input:checked'))
    .map(cb => parseInt(cb.value));
  
  if (currentEditingProject) {
    const index = projects.findIndex(p => p.id === currentEditingProject.id);
    projects[index] = {
      ...projects[index],
      name,
      description,
      startDate,
      endDate,
      status,
      budget,
      supplierIds: checkedSuppliers
    };
    showToast('Projeto atualizado com sucesso!', 'success');
  } else {
    projects.push({
      id: generateId(),
      name,
      description,
      startDate,
      endDate,
      status,
      budget,
      supplierIds: checkedSuppliers,
      createdAt: new Date().toISOString()
    });
    showToast('Projeto adicionado com sucesso!', 'success');
  }
  
  closeProjectModal();
  renderProjects();
  updateDashboard();
}

function editProject(id) {
  const project = projects.find(p => p.id === id);
  if (project) {
    openProjectModal(project);
  }
}

function deleteProject(id) {
  confirmAction('Tem certeza que deseja excluir este projeto?', () => {
    projects = projects.filter(p => p.id !== id);
    renderProjects();
    updateDashboard();
    showToast('Projeto excluído com sucesso!', 'success');
  });
}

// Suppliers Functions
function renderSuppliers() {
  const tbody = document.getElementById('suppliers-tbody');
  const emptyState = document.getElementById('suppliers-empty');
  const table = document.getElementById('suppliers-table');
  
  const searchTerm = document.getElementById('supplier-search').value.toLowerCase();
  const categoryFilter = document.getElementById('supplier-category-filter').value;
  
  let filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchTerm) || 
                         (supplier.contactName || '').toLowerCase().includes(searchTerm);
    const matchesCategory = !categoryFilter || supplier.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  
  if (filteredSuppliers.length === 0) {
    table.style.display = 'none';
    emptyState.classList.add('visible');
  } else {
    table.style.display = 'table';
    emptyState.classList.remove('visible');
  }
  
  tbody.innerHTML = filteredSuppliers.map(supplier => `
    <tr>
      <td><strong>${supplier.name}</strong></td>
      <td>${supplier.contactName}</td>
      <td>${supplier.email}</td>
      <td>${supplier.phone || '-'}</td>
      <td>${getCategoryLabel(supplier.category)}</td>
      <td><span class="status-badge ${supplier.active ? 'active' : 'inactive'}">${supplier.active ? 'Ativo' : 'Inativo'}</span></td>
      <td class="actions-col">
        <button class="action-btn edit" onclick="editSupplier(${supplier.id})" title="Editar">✏️</button>
        <button class="action-btn delete" onclick="deleteSupplier(${supplier.id})" title="Excluir">🗑️</button>
      </td>
    </tr>
  `).join('');
}

function openSupplierModal(supplier = null) {
  const modal = document.getElementById('supplier-modal');
  const title = document.getElementById('supplier-modal-title');
  const form = document.getElementById('supplier-form');
  
  currentEditingSupplier = supplier;
  
  if (supplier) {
    title.textContent = 'Editar Fornecedor';
    document.getElementById('supplier-name').value = supplier.name;
    document.getElementById('supplier-contact-name').value = supplier.contactName;
    document.getElementById('supplier-email').value = supplier.email;
    document.getElementById('supplier-phone').value = supplier.phone || '';
    document.getElementById('supplier-category').value = supplier.category;
    document.getElementById('supplier-notes').value = supplier.notes || '';
    document.getElementById('supplier-active').checked = supplier.active;
  } else {
    title.textContent = 'Adicionar Fornecedor';
    form.reset();
    document.getElementById('supplier-active').checked = true;
  }
  
  modal.classList.add('active');
}

function closeSupplierModal() {
  document.getElementById('supplier-modal').classList.remove('active');
  currentEditingSupplier = null;
}

function saveSupplier(e) {
  e.preventDefault();
  
  const name = document.getElementById('supplier-name').value;
  const contactName = document.getElementById('supplier-contact-name').value;
  const email = document.getElementById('supplier-email').value;
  const phone = document.getElementById('supplier-phone').value;
  const category = document.getElementById('supplier-category').value;
  const notes = document.getElementById('supplier-notes').value;
  const active = document.getElementById('supplier-active').checked;
  
  if (currentEditingSupplier) {
    const index = suppliers.findIndex(s => s.id === currentEditingSupplier.id);
    suppliers[index] = {
      ...suppliers[index],
      name,
      contactName,
      email,
      phone,
      category,
      notes,
      active
    };
    showToast('Fornecedor atualizado com sucesso!', 'success');
  } else {
    suppliers.push({
      id: generateId(),
      name,
      contactName,
      email,
      phone,
      category,
      notes,
      active,
      createdAt: new Date().toISOString()
    });
    showToast('Fornecedor adicionado com sucesso!', 'success');
  }
  
  closeSupplierModal();
  renderSuppliers();
  updateDashboard();
}

function editSupplier(id) {
  const supplier = suppliers.find(s => s.id === id);
  if (supplier) {
    openSupplierModal(supplier);
  }
}

function deleteSupplier(id) {
  // Check if supplier is linked to any projects
  const linkedProjects = projects.filter(p => p.supplierIds.includes(id));
  
  if (linkedProjects.length > 0) {
    const projectNames = linkedProjects.map(p => p.name).join(', ');
    confirmAction(
      `Este fornecedor está vinculado aos projetos: ${projectNames}. Deseja continuar?`,
      () => {
        // Remove supplier from all projects
        projects.forEach(project => {
          project.supplierIds = project.supplierIds.filter(sid => sid !== id);
        });
        suppliers = suppliers.filter(s => s.id !== id);
        renderSuppliers();
        renderProjects();
        updateDashboard();
        showToast('Fornecedor excluído com sucesso!', 'success');
      }
    );
  } else {
    confirmAction('Tem certeza que deseja excluir este fornecedor?', () => {
      suppliers = suppliers.filter(s => s.id !== id);
      renderSuppliers();
      updateDashboard();
      showToast('Fornecedor excluído com sucesso!', 'success');
    });
  }
}

// Confirmation Modal
function confirmAction(message, callback) {
  const modal = document.getElementById('confirm-modal');
  const messageEl = document.getElementById('confirm-modal-message');
  
  messageEl.textContent = message;
  confirmCallback = callback;
  modal.classList.add('active');
}

function closeConfirmModal() {
  document.getElementById('confirm-modal').classList.remove('active');
  confirmCallback = null;
}

function confirmOk() {
  if (confirmCallback) {
    confirmCallback();
  }
  closeConfirmModal();
}

// Data Management
function exportData() {
  const data = {
    exportDate: new Date().toISOString(),
    version: '1.0',
    projects: projects,
    suppliers: suppliers
  };
  
  const dataStr = JSON.stringify(data, null, 2);
  const blob = new Blob([dataStr], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  a.download = `project_data_${timestamp}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  // Update export info
  const exportInfo = document.getElementById('last-export-info');
  exportInfo.textContent = `Última exportação: ${new Date().toLocaleString('pt-BR')}`;
  
  showToast('Dados exportados com sucesso!', 'success');
}

function importData(file) {
  const reader = new FileReader();
  
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      
      if (!data.projects || !data.suppliers) {
        throw new Error('Formato de arquivo inválido');
      }
      
      projects = data.projects;
      suppliers = data.suppliers;
      
      renderProjects();
      renderSuppliers();
      updateDashboard();
      
      // Update import info
      const importInfo = document.getElementById('last-import-info');
      importInfo.textContent = `Última importação: ${new Date().toLocaleString('pt-BR')} (${projects.length} projetos, ${suppliers.length} fornecedores)`;
      
      showToast('Dados importados com sucesso!', 'success');
    } catch (error) {
      showToast('Erro ao importar dados: ' + error.message, 'error');
    }
  };
  
  reader.readAsText(file);
}

function clearAllData() {
  confirmAction(
    'ATENÇÃO: Esta ação irá excluir TODOS os projetos e fornecedores. Esta ação não pode ser desfeita. Deseja continuar?',
    () => {
      projects = [];
      suppliers = [];
      renderProjects();
      renderSuppliers();
      updateDashboard();
      updateDataManagementStats();
      showToast('Todos os dados foram excluídos!', 'info');
    }
  );
}

function updateDataManagementStats() {
  document.getElementById('stat-total-projects').textContent = projects.length;
  document.getElementById('stat-total-suppliers').textContent = suppliers.length;
  
  // Calculate total budget
  const totalBudget = projects.reduce((sum, project) => {
    const budgetStr = (project.budget || '').replace(/[^0-9.,]/g, '').replace('.', '').replace(',', '.');
    const budgetNum = parseFloat(budgetStr) || 0;
    return sum + budgetNum;
  }, 0);
  
  document.getElementById('stat-total-budget').textContent = 
    `R$ ${totalBudget.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  
  // Calculate total project-supplier links
  const totalLinks = projects.reduce((sum, project) => sum + (project.supplierIds?.length || 0), 0);
  document.getElementById('stat-total-links').textContent = totalLinks;
}

// Event Listeners
function initializeEventListeners() {
  // Project modal
  document.getElementById('add-project-btn').addEventListener('click', () => openProjectModal());
  document.getElementById('close-project-modal').addEventListener('click', closeProjectModal);
  document.getElementById('cancel-project-btn').addEventListener('click', closeProjectModal);
  document.getElementById('project-form').addEventListener('submit', saveProject);
  
  // Supplier modal
  document.getElementById('add-supplier-btn').addEventListener('click', () => openSupplierModal());
  document.getElementById('close-supplier-modal').addEventListener('click', closeSupplierModal);
  document.getElementById('cancel-supplier-btn').addEventListener('click', closeSupplierModal);
  document.getElementById('supplier-form').addEventListener('submit', saveSupplier);
  
  // Confirm modal
  document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirmModal);
  document.getElementById('confirm-ok-btn').addEventListener('click', confirmOk);
  
  // Search and filters
  document.getElementById('project-search').addEventListener('input', renderProjects);
  document.getElementById('project-status-filter').addEventListener('change', renderProjects);
  document.getElementById('supplier-search').addEventListener('input', renderSuppliers);
  document.getElementById('supplier-category-filter').addEventListener('change', renderSuppliers);
  
  // Data management
  document.getElementById('export-data-btn').addEventListener('click', exportData);
  document.getElementById('import-data-btn').addEventListener('click', () => {
    document.getElementById('import-file-input').click();
  });
  document.getElementById('import-file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      importData(file);
    }
  });
  document.getElementById('clear-data-btn').addEventListener('click', clearAllData);
  
  // Close modals on overlay click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });
}

// Initialize Application
function initApp() {
  initializeExampleData();
  initializeNavigation();
  initializeEventListeners();
  updateDashboard();
  renderProjects();
  renderSuppliers();
  updateDataManagementStats();
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}