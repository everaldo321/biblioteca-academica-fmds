<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({ modelValue: Boolean, item: Object, loading: Boolean })
const emit = defineEmits(['update:modelValue', 'save'])
const form = reactive({ id: null, nome: '', descricao: '' })

watch(() => props.item, (value) => {
  form.id = value?.id || null
  form.nome = value?.nome || ''
  form.descricao = value?.descricao || ''
}, { immediate: true })
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="520" @update:model-value="$emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>{{ form.id ? 'Editar categoria' : 'Nova categoria' }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="form.nome" label="Nome" :rules="[v => !!v || 'Nome obrigatório']" />
        <v-textarea v-model="form.descricao" label="Descrição" rows="3" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" :loading="loading" :disabled="form.nome.length < 2"
          @click="$emit('save', { ...form })">Salvar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
