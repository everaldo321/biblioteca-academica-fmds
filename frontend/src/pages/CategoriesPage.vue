<script setup>
import { onMounted, ref } from 'vue'
import api from '../services/api'
import CategoryFormDialog from '../components/CategoryFormDialog.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const dialog = ref(false)
const confirm = ref(false)
const selected = ref(null)
const snackbar = ref({ show: false, text: '', color: 'success' })

async function load() {
  loading.value = true
  try {
    const { data } = await api.get('/categorias')
    categories.value = data
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao carregar categorias.', 'error')
  } finally {
    loading.value = false
  }
}

function notify(text, color = 'success') {
  snackbar.value = { show: true, text, color }
}

function openCreate() {
  selected.value = null
  dialog.value = true
}

function openEdit(item) {
  selected.value = { ...item }
  dialog.value = true
}

async function save(payload) {
  saving.value = true
  try {
    if (payload.id) await api.put(`/categorias/${payload.id}`, payload)
    else await api.post('/categorias', payload)
    dialog.value = false
    await load()
    notify(payload.id ? 'Categoria atualizada.' : 'Categoria cadastrada.')
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao salvar categoria.', 'error')
  } finally {
    saving.value = false
  }
}

async function remove() {
  saving.value = true
  try {
    await api.delete(`/categorias/${selected.value.id}`)
    confirm.value = false
    await load()
    notify('Categoria excluída.')
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao excluir categoria.', 'error')
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h5">Categorias</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">Nova categoria</v-btn>
    </div>

    <v-card>
      <v-list :loading="loading">
        <v-list-item v-for="item in categories" :key="item.id">
          <v-list-item-title>{{ item.nome }}</v-list-item-title>
          <v-list-item-subtitle>{{ item.descricao || 'Sem descrição' }}</v-list-item-subtitle>
          <template #append>
            <v-btn icon="mdi-pencil" variant="text" @click="openEdit(item)" />
            <v-btn icon="mdi-delete" variant="text" color="error" @click="selected = item; confirm = true" />
          </template>
        </v-list-item>
      </v-list>
    </v-card>

    <CategoryFormDialog v-model="dialog" :item="selected" :loading="saving" @save="save" />
    <ConfirmDialog v-model="confirm" title="Excluir categoria"
      :text="`Deseja excluir a categoria ${selected?.nome}?`" :loading="saving" @confirm="remove" />
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="4000">{{ snackbar.text }}</v-snackbar>
  </div>
</template>
