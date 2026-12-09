const db = require('../db/mysql');

function validarCategoria(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Informe os dados da categoria.';
  }
  if (typeof body.nome !== 'string' || body.nome.trim().length < 2 || body.nome.trim().length > 100) {
    return 'Informe um nome entre 2 e 100 caracteres.';
  }
  if (body.descricao != null && (typeof body.descricao !== 'string' || body.descricao.trim().length > 255)) {
    return 'A descrição deve ter no máximo 255 caracteres.';
  }
  return null;
}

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
  const erro = validarCategoria(req.body);
  if (erro) return res.status(400).json({ message: erro });
  const { nome, descricao } = req.body;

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
  const erro = validarCategoria(req.body);
  if (erro) return res.status(400).json({ message: erro });
  const { nome, descricao } = req.body;

  try {
    const [result] = await db.query(
      'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?',
      [nome.trim(), descricao?.trim() || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      const [rows] = await db.query('SELECT id FROM categorias WHERE id = ?', [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ message: 'Categoria não encontrada.' });
    }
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
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'Não é possível excluir uma categoria que ainda possui livros.'
      });
    }
    return res.status(500).json({ message: 'Não foi possível excluir a categoria.', error: error.message });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
