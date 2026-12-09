const db = require('../db/mysql');

async function listar(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, nome, descricao FROM categorias ORDER BY nome'
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao listar categorias.', error: error.message });
  }
}

async function buscarPorId(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, nome, descricao FROM categorias WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Categoria não encontrada.' });
    return res.status(200).json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao buscar categoria.', error: error.message });
  }
}

async function criar(req, res) {
  const { nome, descricao } = req.body;
  if (!nome || nome.trim().length < 2) {
    return res.status(400).json({ message: 'O nome da categoria é obrigatório.' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
      [nome.trim(), descricao?.trim() || null]
    );
    return res.status(201).json({ id: result.insertId, nome: nome.trim(), descricao: descricao?.trim() || null });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao cadastrar categoria.', error: error.message });
  }
}

async function atualizar(req, res) {
  const { nome, descricao } = req.body;
  if (!nome || nome.trim().length < 2) {
    return res.status(400).json({ message: 'O nome da categoria é obrigatório.' });
  }

  try {
    const [result] = await db.query(
      'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?',
      [nome.trim(), descricao?.trim() || null, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Categoria não encontrada.' });
    return res.status(200).json({ id: Number(req.params.id), nome: nome.trim(), descricao: descricao?.trim() || null });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao atualizar categoria.', error: error.message });
  }
}

async function excluir(req, res) {
  try {
    const [result] = await db.query('DELETE FROM categorias WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Categoria não encontrada.' });
    return res.status(200).json({ message: 'Categoria excluída com sucesso.' });
  } catch (error) {
    return res.status(500).json({ message: 'Não foi possível excluir a categoria.', error: error.message });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
