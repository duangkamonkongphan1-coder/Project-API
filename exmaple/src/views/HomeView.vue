<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '../stores/todo'

const todoStore = useTodoStore()
const todoText = ref('')
const isLoading = ref(false)

onMounted(async () => {
  await todoStore.loadTodos()
})

const addTodo = async (text) => {
  if (!text.trim()) return
  isLoading.value = true
  try {
    await todoStore.addTodo(text)
    await todoStore.loadTodos()
    todoText.value = ''
  } catch (error) {
    console.log('error', error)
  }
  isLoading.value = false
}

const updateStatus = async (todoId, todoStatus) => {
  isLoading.value = true
  try {
    await todoStore.editTodo({ status: todoStatus }, todoId)
  } catch (error) {
    console.log('error', error)
  }
  isLoading.value = false
}

const removeTodo = async (id) => {
  isLoading.value = true
  try {
    await todoStore.removeTodo(id)
    await todoStore.loadTodos()
  } catch (error) {
    console.log('error', error)
  }
  isLoading.value = false
}
</script>

<template>
  <div class="page-wrapper">
    <header class="page-header">
      <h1>📝 Todo List</h1>
      <p class="subtitle">จัดการรายการสิ่งที่ต้องทำของคุณ</p>
    </header>

    <div class="add-section">
      <div class="input-row">
        <input
          id="todo-input"
          type="text"
          v-model="todoText"
          placeholder="เพิ่มรายการใหม่..."
          @keyup.enter="addTodo(todoText)"
          class="todo-input"
        />
        <button @click="addTodo(todoText)" class="btn btn-add" id="btn-add-todo">
          + เพิ่ม
        </button>
      </div>
    </div>

    <div class="list-section">
      <div v-if="isLoading" class="loading-overlay">
        <div class="spinner"></div>
        <span>กำลังดำเนินการ...</span>
      </div>

      <div v-if="todoStore.list.length === 0 && !isLoading" class="empty-state">
        <div class="empty-icon">📋</div>
        <p>ยังไม่มีรายการ Todo</p>
      </div>

      <div class="todo-list" v-if="!isLoading">
        <div
          class="todo-item"
          v-for="todo in todoStore.list"
          :key="todo.id"
          :class="'status-' + todo.status?.toLowerCase().replace(' ', '-')"
        >
          <div class="todo-name">
            <span class="todo-icon">{{ todo.status === 'Done' ? '✅' : todo.status === 'Doing' ? '🔄' : '⏳' }}</span>
            {{ todo.name }}
          </div>

          <div class="todo-status">
            <select
              v-model="todo.status"
              @change="updateStatus(todo.id, todo.status)"
              class="status-select"
            >
              <option
                v-for="status in todoStore.statuses"
                :key="status"
                :value="status"
              >
                {{ status }}
              </option>
            </select>
          </div>

          <div class="todo-actions">
            <RouterLink :to="{ name: 'edit-view', params: { id: todo.id } }">
              <button class="btn btn-edit" :id="'btn-edit-' + todo.id">✏️ Edit</button>
            </RouterLink>
            <button @click="removeTodo(todo.id)" class="btn btn-delete" :id="'btn-delete-' + todo.id">
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-wrapper {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #94a3b8;
  font-size: 1rem;
}

.add-section {
  margin-bottom: 2rem;
}

.input-row {
  display: flex;
  gap: 0.75rem;
}

.todo-input {
  flex: 1;
  padding: 0.875rem 1.25rem;
  border-radius: 12px;
  border: 2px solid rgba(99, 102, 241, 0.3);
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  font-size: 1rem;
  font-family: inherit;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.todo-input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15);
}

.todo-input::placeholder {
  color: #64748b;
}

.btn {
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s ease;
}

.btn-add {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  white-space: nowrap;
}

.btn-add:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.4);
}

.btn-edit {
  background: rgba(99, 102, 241, 0.15);
  color: #818cf8;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  border-radius: 8px;
  text-decoration: none;
}

.btn-edit:hover {
  background: rgba(99, 102, 241, 0.3);
}

.btn-delete {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
  border-radius: 8px;
}

.btn-delete:hover {
  background: rgba(239, 68, 68, 0.3);
}

.loading-overlay {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3rem;
  color: #94a3b8;
  font-size: 1rem;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(99, 102, 241, 0.3);
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #64748b;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  border-left: 4px solid #475569;
  transition: transform 0.2s, box-shadow 0.2s;
}

.todo-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.todo-item.status-pending {
  border-left-color: #f59e0b;
}

.todo-item.status-doing {
  border-left-color: #3b82f6;
}

.todo-item.status-done {
  border-left-color: #10b981;
  opacity: 0.8;
}

.todo-name {
  flex: 1;
  color: #e2e8f0;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.todo-icon {
  font-size: 1.1rem;
}

.status-select {
  padding: 0.4rem 0.75rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  font-size: 0.85rem;
  font-family: inherit;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s;
}

.status-select:focus {
  border-color: #6366f1;
}

.todo-actions {
  display: flex;
  gap: 0.5rem;
}

.todo-actions a {
  text-decoration: none;
}
</style>
