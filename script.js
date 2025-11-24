document.addEventListener('DOMContentLoaded', () => {
    const habitList = document.getElementById('habit-list');
    const addHabitBtn = document.getElementById('add-habit-btn');
    const addHabitModal = document.getElementById('add-habit-modal');
    const cancelAddBtn = document.getElementById('cancel-add-btn');
    const confirmAddBtn = document.getElementById('confirm-add-btn');
    const newHabitInput = document.getElementById('new-habit-input');

    const progressText = document.getElementById('progress-text');
    const progressPercent = document.getElementById('progress-percent');
    const progressBar = document.getElementById('progress-bar');

    const selectAllBtn = document.getElementById('select-all-btn');
    const unselectAllBtn = document.getElementById('unselect-all-btn');

    let draggedItem = null;

    function updateProgress() {
      const habits = document.querySelectorAll('#habit-list li');
      const total = habits.length;
      let completed = 0;
      habits.forEach(li => {
        const checkbox = li.querySelector('input[type="checkbox"]');
        if (checkbox && checkbox.checked) completed++;
      });
      const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
      if(progressText) progressText.textContent = `${completed} of ${total} habits completed`;
      if(progressPercent) progressPercent.textContent = `${percent}%`;
      if(progressBar) {
        progressBar.style.width = `${percent}%`;
        if (percent > 50) {
          progressBar.classList.remove('bg-red-900');
          progressBar.classList.add('bg-blue-700');
        } else {
          progressBar.classList.remove('bg-blue-700');
          progressBar.classList.add('bg-red-900');
        }
      }
    }

    habitList.addEventListener('change', (e) => {
      if (e.target.matches('input[type="checkbox"]')) {
        updateProgress();
      }
    });

    updateProgress();

    habitList.addEventListener('click', (e) => {
      const target = e.target;
      if (target.closest('.more-options-btn')) {
        e.stopPropagation();
        const btn = target.closest('.more-options-btn');
        const menu = btn.nextElementSibling;
        document.querySelectorAll('.dropdown-menu:not(.hidden)').forEach(menuEl => {
          if (menuEl !== menu) menuEl.classList.add('hidden');
        });
        document.querySelectorAll('.more-options-btn[aria-expanded="true"]').forEach(b => {
          if (b !== btn) b.setAttribute('aria-expanded', 'false');
        });
        const isOpen = !menu.classList.contains('hidden');
        if (isOpen) {
          menu.classList.add('hidden');
          btn.setAttribute('aria-expanded', 'false');
        } else {
          menu.classList.remove('hidden');
          btn.setAttribute('aria-expanded', 'true');
        }
        return;
      }
      if (target.closest('.edit-btn')) {
        e.stopPropagation();
        const li = target.closest('li');
        startEditing(li);
        return;
      }
      if (target.closest('.delete-btn')) {
        e.stopPropagation();
        const li = target.closest('li');
        li.remove();
        updateProgress();
        return;
      }
    });

    document.addEventListener('click', () => {
      document.querySelectorAll('.dropdown-menu:not(.hidden)').forEach(menu => menu.classList.add('hidden'));
      document.querySelectorAll('.more-options-btn[aria-expanded="true"]').forEach(btn => btn.setAttribute('aria-expanded', 'false'));
    });

    addHabitBtn.addEventListener('click', () => {
      addHabitModal.classList.remove('hidden');
      newHabitInput.value = '';
      newHabitInput.focus();
    });

    cancelAddBtn.addEventListener('click', () => {
      addHabitModal.classList.add('hidden');
      newHabitInput.value = '';
    });

    confirmAddBtn.addEventListener('click', () => {
      const habitName = newHabitInput.value.trim();
      if (!habitName) {
        alert('Please enter a habit name.');
        newHabitInput.focus();
        return;
      }
      addHabit(habitName);
      addHabitModal.classList.add('hidden');
      newHabitInput.value = '';
      updateProgress();
    });

    selectAllBtn.addEventListener('click', () => {
      document.querySelectorAll('#habit-list li input[type="checkbox"]').forEach(cb => {
        cb.checked = true;
      });
      updateProgress();
    });

    unselectAllBtn.addEventListener('click', () => {
      document.querySelectorAll('#habit-list li input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
      });
      updateProgress();
    });

    // Drag and drop handlers
    habitList.addEventListener('dragstart', e => {
      const li = e.target.closest('li');
      if (!li) return;
      draggedItem = li;
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      // For Firefox compatibility
      e.dataTransfer.setData('text/plain', '');
    });

    habitList.addEventListener('dragend', e => {
      if (!draggedItem) return;
      draggedItem.classList.remove('dragging');
      draggedItem = null;
      document.querySelectorAll('#habit-list li').forEach(li => li.classList.remove('drag-over'));
    });

    habitList.addEventListener('dragover', e => {
      e.preventDefault();
      const li = e.target.closest('li');
      if (!li || li === draggedItem) return;

      const bounding = li.getBoundingClientRect();
      const offset = e.clientY - bounding.top;
      const after = offset > bounding.height / 2;
      const parent = habitList;

      document.querySelectorAll('#habit-list li').forEach(item => item.classList.remove('drag-over'));

      li.classList.add('drag-over');

      if (after) {
        parent.insertBefore(draggedItem, li.nextSibling);
      } else {
        parent.insertBefore(draggedItem, li);
      }
    });

    habitList.addEventListener('dragleave', e => {
      const li = e.target.closest('li');
      if (li) {
        li.classList.remove('drag-over');
      }
    });

    function addHabit(name) {
      const li = document.createElement('li');
      li.draggable = true;
      li.className = 'bg-gray-50 rounded-md flex justify-between items-center px-4 py-3 relative';

      li.innerHTML = `
        <label class="flex items-center space-x-3 cursor-pointer flex-grow">
          <input type="checkbox" class="form-checkbox h-6 w-6 text-gray-900" aria-label="Not completed ${escapeHtml(name)}" />
          <span class="text-gray-900 text-base select-none ml-2 habit-text">${escapeHtml(name)}</span>
        </label>
        <button
          aria-label="More options for ${escapeHtml(name)}"
          class="text-gray-500 text-xl leading-none relative more-options-btn"
          aria-haspopup="true"
          aria-expanded="false"
        >
          <i class="fas fa-ellipsis-v"></i>
        </button>
        <div class="dropdown-menu hidden flex flex-col right-10 top-10 shadow-md">
          <button class="px-4 py-2 hover:bg-gray-100 edit-btn text-left text-gray-700">Edit</button>
          <button class="px-4 py-2 hover:bg-gray-100 delete-btn text-left text-red-600 font-semibold">Delete</button>
        </div>
      `;

      habitList.appendChild(li);
    }

    function escapeHtml(text) {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
      return text.replace(/[&<>"']/g, (m) => map[m]);
    }

    function startEditing(li) {
      const textSpan = li.querySelector('.habit-text');
      const originalText = textSpan.textContent;
      const checkbox = li.querySelector('input[type="checkbox"]');
      const moreBtn = li.querySelector('.more-options-btn');
      const menu = li.querySelector('.dropdown-menu');

      menu.classList.add('hidden');
      moreBtn.classList.add('pointer-events-none');
      moreBtn.setAttribute('aria-expanded', 'false');

      const input = document.createElement('input');
      input.type = 'text';
      input.value = originalText;
      input.className = 'border rounded-md px-2 py-1 w-full text-base';
      input.setAttribute('aria-label', 'Edit habit name');

      textSpan.replaceWith(input);
      input.focus();

      const saveBtn = document.createElement('button');
      saveBtn.textContent = 'Save';
      saveBtn.className = 'ml-2 px-3 py-1 bg-green-500 text-white rounded-md hover:bg-green-600';

      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = 'Cancel';
      cancelBtn.className = 'ml-2 px-3 py-1 bg-gray-300 rounded-md hover:bg-gray-400';

      input.insertAdjacentElement('afterend', saveBtn);
      saveBtn.insertAdjacentElement('afterend', cancelBtn);

      checkbox.disabled = true;

      saveBtn.addEventListener('click', () => {
        if (input.value.trim() === '') {
          alert('Habit name cannot be empty');
          input.focus();
          return;
        }
        const newSpan = document.createElement('span');
        newSpan.className = textSpan.className;
        newSpan.textContent = input.value.trim();
        newSpan.classList.add('habit-text');
        input.replaceWith(newSpan);
        saveBtn.remove();
        cancelBtn.remove();
        checkbox.disabled = false;
        moreBtn.classList.remove('pointer-events-none');
      });

      cancelBtn.addEventListener('click', () => {
        const originalSpan = document.createElement('span');
        originalSpan.className = textSpan.className;
        originalSpan.textContent = originalText;
        originalSpan.classList.add('habit-text');
        input.replaceWith(originalSpan);
        saveBtn.remove();
        cancelBtn.remove();
        checkbox.disabled = false;
        moreBtn.classList.remove('pointer-events-none');
      });
    }
  });