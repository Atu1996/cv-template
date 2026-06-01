import './style.css'

// Keys for LocalStorage
const STORAGE_KEY_PREFIX = 'cv_builder_';
const PROFILE_IMAGE_KEY = STORAGE_KEY_PREFIX + 'profile_img';
const THEME_KEY = STORAGE_KEY_PREFIX + 'theme';

const themes = {
  blue: {
    '--header-bg-color': '#3b4859',
    '--left-bg-color': '#d1d7dc',
    '--accent-color': '#3b4859'
  },
  green: {
    '--header-bg-color': '#2d5a27',
    '--left-bg-color': '#d8e2dc',
    '--accent-color': '#2d5a27'
  },
  burgundy: {
    '--header-bg-color': '#6b2d38',
    '--left-bg-color': '#e8d5d8',
    '--accent-color': '#6b2d38'
  },
  charcoal: {
    '--header-bg-color': '#2b2b2b',
    '--left-bg-color': '#e0e0e0',
    '--accent-color': '#2b2b2b'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const btnPrint = document.getElementById('btn-print');
  const btnReset = document.getElementById('btn-reset');
  const toggleEdit = document.getElementById('toggle-edit');
  const toast = document.getElementById('toast');
  const printModal = document.getElementById('print-modal');
  const modalClose = document.getElementById('modal-close');
  
  const avatarClickable = document.getElementById('avatar-clickable');
  const avatarInput = document.getElementById('avatar-input');
  const avatarImg = document.getElementById('avatar-img');

  const editableElements = document.querySelectorAll('.editable');
  
  // --- STATE ---
  let editModeActive = true; // Enabled by default on startup

  // --- THEME PALETTES ---
  function applyTheme(themeName) {
    const theme = themes[themeName] || themes.blue;
    Object.entries(theme).forEach(([property, value]) => {
      document.documentElement.style.setProperty(property, value);
    });
    
    // Update active class on buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
      if (btn.getAttribute('data-theme') === themeName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    localStorage.setItem(THEME_KEY, themeName);
  }

  // Bind theme button events
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedTheme = btn.getAttribute('data-theme');
      applyTheme(selectedTheme);
      showToast(`Palette changed to ${btn.title}!`);
    });
  });

  // --- INITIALIZE DATA ---
  loadCVData();
  const savedTheme = localStorage.getItem(THEME_KEY) || 'blue';
  applyTheme(savedTheme);
  
  // Set initial body class
  updateEditModeClass();

  // --- EDIT MODE TOGGLE ---
  toggleEdit.addEventListener('click', () => {
    editModeActive = !editModeActive;
    updateEditModeClass();
  });

  function updateEditModeClass() {
    if (editModeActive) {
      document.body.classList.add('edit-mode-active');
      toggleEdit.classList.add('active');
      toggleEdit.innerHTML = `<span class="icon">✏️</span> Edit Mode: ON`;
      
      // Enable contenteditable for all elements with class editable
      document.querySelectorAll('.editable').forEach(el => {
        el.setAttribute('contenteditable', 'true');
      });
    } else {
      document.body.classList.remove('edit-mode-active');
      toggleEdit.classList.remove('active');
      toggleEdit.innerHTML = `<span class="icon">👁️</span> Preview Mode`;
      
      // Disable contenteditable
      document.querySelectorAll('.editable').forEach(el => {
        el.setAttribute('contenteditable', 'false');
      });
    }
  }

  // --- DYNAMIC ITEMS EVENT DELEGATION & ACTION HANDLERS ---
  
  // Helper to add items dynamically
  function addItemToContainer(targetKey, container) {
    if (targetKey === 'contact-list-container') {
      const li = document.createElement('li');
      li.className = 'contact-item';
      li.innerHTML = `
        <span class="contact-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
        </span>
        <span class="editable" contenteditable="true">New Contact Info</span>
        <button class="delete-item-btn" title="Delete item">×</button>
      `;
      container.appendChild(li);
    } 
    else if (targetKey === 'education-container') {
      const div = document.createElement('div');
      div.className = 'edu-item';
      div.innerHTML = `
        <p class="edu-school-name"><strong class="editable" contenteditable="true">New University / School</strong></p>
        <p class="edu-degree-name"><span class="editable" contenteditable="true">Degree / Certification</span></p>
        <p class="edu-date-span"><span class="editable" contenteditable="true">2026 - Present</span></p>
        <button class="delete-item-btn" title="Delete item">×</button>
      `;
      container.appendChild(div);
    } 
    else if (targetKey === 'soft-skills-container') {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="editable" contenteditable="true">New soft skill</span>
        <button class="delete-item-btn" title="Delete item">×</button>
      `;
      container.appendChild(li);
    } 
    else if (targetKey === 'languages-container') {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="editable" contenteditable="true">New language proficiency info</span>
        <button class="delete-item-btn" title="Delete item">×</button>
      `;
      container.appendChild(li);
    } 
    else if (targetKey === 'activities-container') {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="editable" contenteditable="true">New social activity or volunteering work</span>
        <button class="delete-item-btn" title="Delete item">×</button>
      `;
      container.appendChild(li);
    } 
    else if (targetKey === 'tech-skills-container') {
      const div = document.createElement('div');
      div.className = 'skill-category';
      div.style.marginBottom = '12px';
      div.innerHTML = `
        <p style="font-weight: 700; font-size: 9.5pt; text-decoration: underline; display: inline-block;" class="editable" contenteditable="true">NEW CATEGORY</p>
        <button class="delete-item-btn">×</button>
        <ul class="skills-list" style="padding-left: 12px; margin-top: 4px;">
          <li>
            <span class="editable" contenteditable="true">Skill details/experience</span>
            <button class="delete-item-btn" title="Delete item">×</button>
          </li>
        </ul>
        <button class="add-subitem-btn" style="font-size: 8pt; background: transparent; border: 1px dashed var(--border-color); padding: 2px 6px; margin-top: 4px; cursor: pointer; border-radius: 3px;">+ Add detail</button>
      `;
      container.appendChild(div);
    } 
    else if (targetKey === 'projects-timeline-p2' || targetKey === 'projects-timeline-p3' || targetKey === 'projects-timeline-p4') {
      const div = document.createElement('div');
      div.className = 'timeline-item';
      div.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="timeline-header">
            <h3 class="job-company editable" contenteditable="true">NEW PROJECT</h3>
            <span class="job-date editable" contenteditable="true">DATE - DATE</span>
          </div>
          <p class="job-role editable" contenteditable="true">Project Role / Job Position</p>
          <div class="project-details" style="font-size: 9pt; margin: 4px 0; color: var(--text-secondary);">
            <strong>Client:</strong> <span class="editable" contenteditable="true">Client Name</span> | 
            <strong>Team Size:</strong> <span class="editable" contenteditable="true">1</span>
          </div>
          <p class="project-description" style="font-size: 9.5pt; margin-bottom: 5px; text-align: justify;">
            <strong>Description:</strong> <span class="editable" contenteditable="true">Project description goes here.</span>
          </p>
          <p class="project-tech" style="font-size: 9.5pt; margin-bottom: 6px;">
            <strong>Technologies:</strong> <span class="editable" contenteditable="true">Tech 1, Tech 2</span>
          </p>
          <strong>Responsibilities:</strong>
          <ul class="job-desc" style="padding-left: 15px; margin-top: 2px;">
            <li class="editable" contenteditable="true">New responsibility bullet point</li>
          </ul>
          <button class="add-responsibility-btn" style="font-size: 8pt; background: transparent; border: 1px dashed var(--border-color); padding: 2px 6px; margin-top: 4px; cursor: pointer; border-radius: 3px;">+ Add Responsibility</button>
        </div>
        <button class="delete-item-btn" title="Delete project">×</button>
      `;
      container.appendChild(div);
    }

    // Save container state
    localStorage.setItem(STORAGE_KEY_PREFIX + targetKey, container.innerHTML);
    showToast('Section item added!');
  }

  // Dynamic Add / Delete click delegation
  document.body.addEventListener('click', (e) => {
    // 1. Delete Item Button
    const deleteBtn = e.target.closest('.delete-item-btn');
    if (deleteBtn) {
      const item = deleteBtn.parentElement;
      const container = item.closest('.editable-container');
      if (confirm('Are you sure you want to delete this item?')) {
        item.remove();
        if (container) {
          localStorage.setItem(STORAGE_KEY_PREFIX + container.getAttribute('data-key'), container.innerHTML);
          showToast('Item deleted!');
        }
      }
      return;
    }

    // 1b. Delete Entire Section Button
    const deleteSectionBtn = e.target.closest('.delete-section-btn');
    if (deleteSectionBtn) {
      const section = deleteSectionBtn.closest('section');
      if (section && confirm('Are you sure you want to delete this entire section?')) {
        const sectionId = section.getAttribute('data-section-id');
        section.remove();
        if (sectionId) {
          const deletedSections = JSON.parse(localStorage.getItem(STORAGE_KEY_PREFIX + 'deleted_sections') || '[]');
          if (!deletedSections.includes(sectionId)) {
            deletedSections.push(sectionId);
            localStorage.setItem(STORAGE_KEY_PREFIX + 'deleted_sections', JSON.stringify(deletedSections));
          }
          showToast('Section deleted!');
        }
      }
      return;
    }

    // 2. Add Item Button
    const addBtn = e.target.closest('.add-item-btn');
    if (addBtn) {
      const targetKey = addBtn.getAttribute('data-target');
      const container = document.querySelector(`[data-key="${targetKey}"]`);
      if (container) {
        addItemToContainer(targetKey, container);
      }
      return;
    }

    // 3. Add Sub-item (Tech details detail)
    const addSubitemBtn = e.target.closest('.add-subitem-btn');
    if (addSubitemBtn) {
      const category = addSubitemBtn.closest('.skill-category');
      const list = category ? category.querySelector('.skills-list') : null;
      if (list) {
        const li = document.createElement('li');
        li.innerHTML = `
          <span class="editable" contenteditable="true">New skill detail</span>
          <button class="delete-item-btn" title="Delete item">×</button>
        `;
        list.appendChild(li);
        const container = list.closest('.editable-container');
        if (container) {
          localStorage.setItem(STORAGE_KEY_PREFIX + container.getAttribute('data-key'), container.innerHTML);
          showToast('Skill detail added!');
        }
      }
      return;
    }

    // 4. Add Project Responsibility
    const addRespBtn = e.target.closest('.add-responsibility-btn');
    if (addRespBtn) {
      const timelineContent = addRespBtn.closest('.timeline-content');
      const list = timelineContent ? timelineContent.querySelector('.job-desc') : null;
      if (list) {
        const li = document.createElement('li');
        li.className = 'editable';
        li.setAttribute('contenteditable', 'true');
        li.innerHTML = 'New responsibility bullet point';
        list.appendChild(li);
        const container = list.closest('.editable-container');
        if (container) {
          localStorage.setItem(STORAGE_KEY_PREFIX + container.getAttribute('data-key'), container.innerHTML);
          showToast('Responsibility added!');
        }
      }
      return;
    }
  });

  // --- AUTO SAVE TO LOCALSTORAGE ---
  function saveElement(target) {
    // 1. If inside an editable-container, save the parent innerHTML
    const container = target.closest('.editable-container');
    if (container) {
      localStorage.setItem(STORAGE_KEY_PREFIX + container.getAttribute('data-key'), container.innerHTML);
    }
    
    // 2. Save individual field if data-key is set
    const key = target.getAttribute('data-key');
    if (key) {
      localStorage.setItem(STORAGE_KEY_PREFIX + key, target.innerHTML);
    }
  }

  function syncAcrossPages(target) {
    const key = target.getAttribute('data-key');
    if (!key) return;
    
    // Sync names
    if (key === 'cv-name' || key === 'cv-name-p2' || key === 'cv-name-p3' || key === 'cv-name-p4') {
      const value = target.innerHTML;
      ['cv-name', 'cv-name-p2', 'cv-name-p3', 'cv-name-p4'].forEach(k => {
        const el = document.querySelector(`[data-key="${k}"]`);
        if (el && el.innerHTML !== value) {
          el.innerHTML = value;
          localStorage.setItem(STORAGE_KEY_PREFIX + k, value);
        }
      });
    }
    // Sync titles
    if (key === 'cv-title' || key === 'cv-title-p2' || key === 'cv-title-p3' || key === 'cv-title-p4') {
      const value = target.innerHTML;
      ['cv-title', 'cv-title-p2', 'cv-title-p3', 'cv-title-p4'].forEach(k => {
        const el = document.querySelector(`[data-key="${k}"]`);
        if (el && el.innerHTML !== value) {
          el.innerHTML = value;
          localStorage.setItem(STORAGE_KEY_PREFIX + k, value);
        }
      });
    }
  }

  // Use event delegation for input & blur to support dynamic added items
  let saveTimeout;
  document.body.addEventListener('input', (e) => {
    if (e.target.classList.contains('editable')) {
      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => {
        saveElement(e.target);
        syncAcrossPages(e.target);
        showToast('Saving...');
      }, 800);
    }
  });

  document.body.addEventListener('focusout', (e) => {
    if (e.target.classList.contains('editable')) {
      saveElement(e.target);
      syncAcrossPages(e.target);
      showToast('Changes saved!');
    }
  });

  function ensureDeleteButtons(container) {
    // 1. Contact list items
    container.querySelectorAll('.contact-list li').forEach(li => {
      if (!li.querySelector('.delete-item-btn')) {
        const btn = document.createElement('button');
        btn.className = 'delete-item-btn';
        btn.title = 'Delete item';
        btn.innerHTML = '×';
        li.appendChild(btn);
      }
    });
    // 2. Education items
    container.querySelectorAll('.education-container .edu-item').forEach(item => {
      if (!item.querySelector('.delete-item-btn')) {
        const btn = document.createElement('button');
        btn.className = 'delete-item-btn';
        btn.title = 'Delete item';
        btn.innerHTML = '×';
        item.appendChild(btn);
      }
    });
    // 3. Skills lists items (Soft Skills, Languages, Activities, Technical Sub-skills)
    container.querySelectorAll('.skills-list li').forEach(li => {
      if (!li.querySelector('.delete-item-btn')) {
        const btn = document.createElement('button');
        btn.className = 'delete-item-btn';
        btn.title = 'Delete item';
        btn.innerHTML = '×';
        li.appendChild(btn);
      }
    });
    // 4. Technical Skill Categories
    container.querySelectorAll('.skill-category').forEach(cat => {
      if (!cat.querySelector(':scope > .delete-item-btn')) {
        const p = cat.querySelector('p');
        if (p) {
          const btn = document.createElement('button');
          btn.className = 'delete-item-btn';
          btn.innerHTML = '×';
          p.after(btn);
        }
      }
    });
    // 5. Timeline items (Projects)
    container.querySelectorAll('.timeline-item').forEach(item => {
      if (!item.querySelector(':scope > .delete-item-btn')) {
        const btn = document.createElement('button');
        btn.className = 'delete-item-btn';
        btn.title = 'Delete project';
        btn.innerHTML = '×';
        item.appendChild(btn);
      }
    });
  }

  function loadCVData() {
    // Ensure hardcoded page template elements initially have delete buttons
    ensureDeleteButtons(document.body);

    // 1. Load editable container structures
    document.querySelectorAll('.editable-container').forEach(container => {
      const key = container.getAttribute('data-key');
      const savedVal = localStorage.getItem(STORAGE_KEY_PREFIX + key);
      if (savedVal !== null) {
        container.innerHTML = savedVal;
      }
      ensureDeleteButtons(container);
    });

    // 2. Load separate text content
    document.querySelectorAll('.editable').forEach(el => {
      const key = el.getAttribute('data-key');
      if (key) {
        const savedVal = localStorage.getItem(STORAGE_KEY_PREFIX + key);
        if (savedVal !== null) {
          el.innerHTML = savedVal;
        }
      }
    });

    // 3. Load profile photo
    const savedPhoto = localStorage.getItem(PROFILE_IMAGE_KEY);
    if (savedPhoto) {
      avatarImg.src = savedPhoto;
    }

    // 4. Load deleted sections
    const deletedSections = JSON.parse(localStorage.getItem(STORAGE_KEY_PREFIX + 'deleted_sections') || '[]');
    deletedSections.forEach(id => {
      const el = document.querySelector(`[data-section-id="${id}"]`);
      if (el) {
        el.remove();
      }
    });
  }

  // --- TOAST NOTIFICATION ---
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  }

  // --- PROFILE IMAGE UPLOAD ---
  avatarClickable.addEventListener('click', () => {
    if (editModeActive) {
      avatarInput.click();
    } else {
      showToast('Enable Edit Mode to change profile picture!');
    }
  });

  avatarInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        showToast('Please upload an image file!');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = function(event) {
        const base64String = event.target.result;
        avatarImg.src = base64String;
        try {
          localStorage.setItem(PROFILE_IMAGE_KEY, base64String);
          showToast('Profile photo updated!');
        } catch (error) {
          // If storage limit is exceeded
          console.warn('Image size too big to save to localStorage. Showing locally.');
          showToast('Photo uploaded (too large to auto-save).');
        }
      };
      reader.readAsDataURL(file);
    }
  });

  // --- PRINT / PDF EXPORT ---
  btnPrint.addEventListener('click', () => {
    // Temporarily turn off edit mode for clean preview/print
    const previousEditModeState = editModeActive;
    if (editModeActive) {
      editModeActive = false;
      updateEditModeClass();
    }

    // Show print instructions modal
    printModal.classList.add('show');

    // Store state in window object to recover after print
    window._prevEditState = previousEditModeState;
  });

  modalClose.addEventListener('click', () => {
    printModal.classList.remove('show');
    // Open print dialog
    window.print();
  });

  // Listen for printing event (when the user cancels or closes print dialog)
  window.addEventListener('afterprint', () => {
    // Restore the edit mode if it was previously active
    if (window._prevEditState) {
      editModeActive = true;
      updateEditModeClass();
      window._prevEditState = null;
    }
  });

  // --- RESET ALL DATA ---
  btnReset.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset the CV to default template content? This will delete all your edits.')) {
      // Clear localStorage items matching our prefix
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith(STORAGE_KEY_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
      // Reload page to restore original template HTML
      window.location.reload();
    }
  });
});
