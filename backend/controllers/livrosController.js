const db = require('../db/mysql');

function validarLivro(body) {
  const { titulo, autor, isbn, ano_publicacao, paginas, disponivel, categoria_id } = body;
  if (!titulo || titulo.trim().length < 2) return 'O título é obrigatório.';
  if (!autor || autor.trim().length < 2) return 'O autor é obrigatório.';
  if (!isbn || isbn.trim().length < 5) return 'O ISBN é obrigatório.';
  if (!ano_publicacao || !/^\d{4}-\d{2}-\d{2}$/.test(String(ano_publicacao))) {
    return 'Informe uma data de publicação válida.';
  }
  if (!paginas || Number(paginas) < 1) return 'O número de páginas deve ser maior que zero.';
  if (typeof disponivel !== 'boolean') return 'Informe a disponibilidade.';
  if (!categoria_id) return 'Selecione uma categoria.';
  return null;
}

async function listar(req, res) {
  try {
    const where = [];
    const values = [];
    if (req.query.titulo) {
      where.push('l.titulo LIKE ?');
      values.push(`%${req.query.titulo}%`);
    }
    if (req.query.categoriaId) {
      where.push('l.categoria_id = ?');
      values.push(req.query.categoriaId);
    }
    const sql = `SELECT l.id, l.titulo, l.autor, l.isbn, l.ano_publicacao,
      l.paginas, l.disponivel, l.categoria_id, c.nome AS categoria
      FROM livros l JOIN categorias c ON c.id = l.categoria_id
      ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY l.titulo`;
    const [rows] = await db.query(sql, values);
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao listar livros.', error: error.message });
  }
}

async function buscarPorId(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT l.id, l.titulo, l.autor, l.isbn, l.ano_publicacao,
       l.paginas, l.disponivel, l.categoria_id, c.nome AS categoria
       FROM livros l JOIN categorias c ON c.id = l.categoria_id WHERE l.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Livro não encontrado.' });
    return res.status(200).json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao buscar livro.', error: error.message });
  }
}

async function criar(req, res) {
  const erro = validarLivro(req.body);
  if (erro) return res.status(400).json({ message: erro });
  const { titulo, autor, isbn, ano_publicacao, paginas, disponivel, categoria_id } = req.body;

  try {
    const [categoria] = await db.query('SELECT id FROM categorias WHERE id = ?', [categoria_id]);
    if (categoria.length === 0) return res.status(400).json({ message: 'Categoria inválida.' });
    const [result] = await db.query(
      `INSERT INTO livros (titulo, autor, isbn, ano_publicacao, paginas, disponivel, categoria_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [titulo.trim(), autor.trim(), isbn.trim(), ano_publicacao, Number(paginas), disponivel, categoria_id]
    );
    return res.status(201).json({ id: result.insertId, ...req.body });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao cadastrar livro.', error: error.message });
  }
}

async function atualizar(req, res) {
  const erro = validarLivro(req.body);
  if (erro) return res.status(400).json({ message: erro });
  const { titulo, autor, isbn, ano_publicacao, paginas, disponivel, categoria_id } = req.body;

  try {
    const [categoria] = await db.query('SELECT id FROM categorias WHERE id = ?', [categoria_id]);
    if (categoria.length === 0) return res.status(400).json({ message: 'Categoria inválida.' });
    const [result] = await db.query(
      `UPDATE livros SET titulo = ?, autor = ?, isbn = ?, ano_publicacao = ?,
       paginas = ?, disponivel = ?, categoria_id = ? WHERE id = ?`,
      [titulo.trim(), autor.trim(), isbn.trim(), ano_publicacao, Number(paginas), disponivel, categoria_id, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Livro não encontrado.' });
    return res.status(200).json({ id: Number(req.params.id), ...req.body });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao atualizar livro.', error: error.message });
  }
}

async function excluir(req, res) {
  try {
    const [result] = await db.query('DELETE FROM livros WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Livro não encontrado.' });
    return res.status(200).json({ message: 'Livro excluído com sucesso.' });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao excluir livro.', error: error.message });
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, excluir };
