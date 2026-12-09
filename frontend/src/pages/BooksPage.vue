<script setup>
import { onMounted, ref } from 'vue'
import api from '../services/api'
import BookFormDialog from '../components/BookFormDialog.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const books = ref([])
const categories = ref([])
const filters = ref({ titulo: '', categoriaId: null })
const loading = ref(false)
const saving = ref(false)
const dialog = ref(false)
const confirm = ref(false)
const selected = ref(null)
const snackbar = ref({ show: false, text: '', color: 'success' })

const headers = [
  { title: 'Título', key: 'titulo' },
  { title: 'Autor', key: 'autor' },
  { title: 'Categoria', key: 'categoria' },
  { title: 'Publicação', key: 'ano_publicacao' },
  { title: 'Páginas', key: 'paginas', align: 'end' },
  { title: 'Disponível', key: 'disponivel', align: 'center' },
  { title: 'Ações', key: 'actions', sortable: false, align: 'end' }
]

function notify(text, color = 'success') {
  snackbar.value = { show: true, text, color }
}

async function loadCategories() {
  try {
    const { data } = await api.get('/categorias')
    categories.value = data
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao carregar categorias.', 'error')
  }
}

async function load() {
  loading.value = true
  try {
    const params = {}
    if (filters.value.titulo) params.titulo = filters.value.titulo
    if (filters.value.categoriaId) params.categoriaId = filters.value.categoriaId
    const { data } = await api.get('/livros', { params })
    books.value = data
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao carregar livros.', 'error')
  } finally {
    loading.value = false
  }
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
    if (payload.id) await api.put(`/livros/${payload.id}`, payload)
    else await api.post('/livros', payload)
    dialog.value = false
    await load()
    notify(payload.id ? 'Livro atualizado.' : 'Livro cadastrado.')
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao salvar livro.', 'error')
  } finally {
    saving.value = false
  }
}

async function remove() {
  saving.value = true
  try {
    await api.delete(`/livros/${selected.value.id}`)
    confirm.value = false
    await load()
    notify('Livro excluído.')
  } catch (error) {
    notify(error.response?.data?.message || 'Erro ao excluir livro.', 'error')
  } finally {
    saving.value = false
  }
}

function formatDate(value) {
  if (!value) return '-'
  return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('pt-BR')
}

onMounted(async () => {
  await loadCategories()
  await load()
})
</script>

<template>
  <div>
    <div class="d-flex align-center mb-4">
      <h1 class="text-h5">Livros</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">Novo livro</v-btn>
    </div>

    <v-card class="mb-4" elevation="1">
      <v-card-text>
        <v-row>
          <v-col cols="12" sm="6" md="5">
            <v-text-field v-model="filters.titulo" label="Buscar por título" prepend-inner-icon="mdi-magnify"
              clearable hide-details @keyup.enter="load" />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select v-model="filters.categoriaId" :items="categories" item-title="nome" item-value="id"
              label="Filtrar categoria" clearable hide-details />
          </v-col>
          <v-col cols="12" md="3" class="d-flex align-center">
            <v-btn color="primary" block prepend-icon="mdi-filter" :loading="loading" @click="load">
              Aplicar filtros
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-card>
      <v-data-table :headers="headers" :items="books" :loading="loading" items-per-page="10">
        <template #item.ano_publicacao="{ item }">{{ formatDate(item.ano_publicacao) }}</template>
        <template #item.disponivel="{ item }">
          <v-chip :color="item.disponivel ? 'success' : 'grey'" size="small"
            :text="item.disponivel ? 'Sim' : 'Não'" />
        </template>
        <template #item.actions="{ item }">
          <v-btn icon="mdi-pencil" size="small" variant="text" @click="openEdit(item)" />
          <v-btn icon="mdi-delete" size="small" variant="text" color="error"
            @click="selected = item; confirm = true" />
        </template>
      </v-data-table>
    </v-card>

    <BookFormDialog v-model="dialog" :item="selected" :categories="categories" :loading="saving" @save="save" />
    <ConfirmDialog v-model="confirm" title="Excluir livro"
      :text="`Deseja excluir o livro ${selected?.titulo}?`" :loading="saving" @confirm="remove" />
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="4000">{{ snackbar.text }}</v-snackbar>
  </div>
</template>
