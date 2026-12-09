<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  item: Object,
  categories: Array,
  loading: Boolean
})
const emit = defineEmits(['update:modelValue', 'save'])
const form = reactive({
  id: null,
  titulo: '',
  autor: '',
  isbn: '',
  ano_publicacao: '',
  paginas: null,
  disponivel: true,
  categoria_id: null
})

watch(() => props.item, (value) => {
  form.id = value?.id || null
  form.titulo = value?.titulo || ''
  form.autor = value?.autor || ''
  form.isbn = value?.isbn || ''
  form.ano_publicacao = value?.ano_publicacao?.slice(0, 10) || ''
  form.paginas = value?.paginas || null
  form.disponivel = value?.disponivel ?? true
  form.categoria_id = value?.categoria_id || null
}, { immediate: true })

const canSave = () =>
  form.titulo.length >= 2 &&
  form.autor.length >= 2 &&
  form.isbn.length >= 5 &&
  form.ano_publicacao &&
  Number(form.paginas) > 0 &&
  Boolean(form.categoria_id)
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="720" scrollable
    @update:model-value="$emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>{{ form.id ? 'Editar livro' : 'Novo livro' }}</v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="12" md="8">
            <v-text-field v-model="form.titulo" label="Título" :rules="[v => v?.length >= 2 || 'Título obrigatório']" />
          </v-col>
          <v-col cols="12" md="4">
            <v-switch v-model="form.disponivel" label="Disponível" color="success" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.autor" label="Autor" :rules="[v => v?.length >= 2 || 'Autor obrigatório']" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="form.isbn" label="ISBN" :rules="[v => v?.length >= 5 || 'ISBN inválido']" />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field v-model="form.ano_publicacao" label="Data de publicação" type="date"
              :rules="[v => !!v || 'Data obrigatória']" />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field v-model="form.paginas" label="Páginas" type="number" min="1"
              :rules="[v => Number(v) > 0 || 'Informe páginas válidas']" />
          </v-col>
          <v-col cols="12" md="4">
            <v-select v-model="form.categoria_id" :items="categories" item-title="nome" item-value="id"
              label="Categoria" :rules="[v => !!v || 'Selecione uma categoria']" />
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" :loading="loading" :disabled="!canSave()"
          @click="$emit('save', { ...form })">Salvar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
