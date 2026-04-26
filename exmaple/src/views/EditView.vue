<script setup>
import { onMounted, ref, reactive } from 'vue'
import { useTodoStore } from '../stores/todo'
import { useRoute, RouterLink, useRouter } from 'vue-router'

const todoStore = useTodoStore()
const route = useRoute()
const router = useRouter()

const todoId = ref(-1)
const todoData = reactive({
  name: '',
  status: ''
})
const isLoaded = ref(false)
const isSaving = ref(false)
const showSuccess = ref(false)

const editTodo = async (todoData, todoId) => {
  isSaving.value = true
  try {
    await todoStore.editTodo(todoData, todoId)
    showSuccess.value = true
    setTimeout(() => {
      showSuccess.value = false
      router.push({ name: 'home' })
    }, 1500)
  } catch (error) {
    console.log('error', error)
  }
  isSaving.value = false
}

onMounted(async () => {
  try {
    todoId.value = parseInt(route.params.id)
    await todoStore.loadTodo(todoId.value)
    todoData.name = todoStore.selectedTodo.name
    todoData.status = todoStore.selectedTodo.status
    isLoaded.value = true
  } catch (error) {
    console.log('error', error)
  }
})
</script>

<template>
  <div class="page-wrapper">
    <div class="back-bar">
      <RouterLink :to="{ name: 'home' }" class="back-link" id="btn-back-home">
        ← กลับหน้าหลัก
      </RouterLink>
    </div>

    <div class="edit-card">
      <h1 class="edit-title">✏️ แก้ไข Todo</h1>

      <div v-if="!isLoaded" class="loading-state">
        <div class="spinner"></div>
        <span>กำลังโหลดข้อมูล...</span>
      </div>

      <div v-if="isLoaded" class="form-body">
        <div v-if="showSuccess" class="success-banner">
          ✅ อัพเดทสำเร็จแล้ว! กำลังกลับหน้าหลัก...
        </div>

        <div class="form-group">
          <label for="edit-name">ชื่อ Todo</label>
          <input
            id="edit-name"
            type="text"
            v-model="todoData.name"
            class="form-input"
            placeholder="ชื่อ Todo..."
          />
        </div>

        <div class="form-group">
          <label for="edit-status">สถานะ</label>
          <select id="edit-status" v-model="todoData.status" class="form-select">
            <option
              v-for="status in todoStore.statuses"
              :key="status"
              :value="status"
            >
              {{ status }}
            </option>
          </select>
        </div>

        <button
          @click="editTodo(todoData, todoId)"
          class="btn btn-save"
          id="btn-save-todo"
          :disabled="isSaving"
        >
          <span v-if="isSaving">กำลังบันทึก...</span>
          <span v-else>💾 บันทึก</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-wrapper {
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.back-bar {
  margin-bottom: 1.5rem;
}

.back-link {
  color: #818cf8;
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.back-link:hover {
  color: #6366f1;
}

.edit-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 2.5rem 2rem;
}

.edit-title {
  font-size: 1.75rem;
  font-weight: 800;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 2rem;
  text-align: center;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3rem;
  color: #94a3b8;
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

.form-body {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  color: #94a3b8;
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-input,
.form-select {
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

.form-input:focus,
.form-select:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15);
}

.form-select option {
  background: #1e293b;
}

.btn-save {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s ease;
  width: 100%;
}

.btn-save:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.4);
}

.btn-save:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success-banner {
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.4);
  color: #34d399;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 500;
  text-align: center;
}
</style>
