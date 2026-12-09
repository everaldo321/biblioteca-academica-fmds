const db = require('../db/mysql');

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function validarLivro(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Informe os dados do livro.';
  }

  const { titulo, autor, isbn, ano_publicacao, paginas, disponivel, categoria_id } = body;
  if (typeof titulo !== 'string' || titulo.trim().length < 2 || titulo.trim().length > 150) {
    return 'Informe um título entre 2 e 150 caracteres.';
  }
  if (typeof autor !== 'string' || autor.trim().length < 2 || autor.trim().length > 150) {
    return 'Informe um autor entre 2 e 150 caracteres.';
  }
  if (typeof isbn !== 'string' || isbn.trim().length < 5 || isbn.trim().length > 30) {
    return 'Informe um ISBN entre 5 e 30 caracteres.';
  }
  if (!isValidDate(ano_publicacao)) {
    return 'Informe uma data de publicação válida.';
  }
  if (!Number.isInteger(Number(paginas)) || Number(paginas) < 1) {
    return 'O número de páginas deve ser um inteiro maior que zero.';
  }
  if (typeof disponivel !== 'boolean') return 'Informe a disponibilidade.';
  if (!Number.isInteger(Number(categoria_id)) || Number(categoria_id) < 1) {
    return 'Selecione uma categoria válida.';
  }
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
    if (result.affectedRows === 0) {
      const [rows] = await db.query('SELECT id FROM livros WHERE id = ?', [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ message: 'Livro não encontrado.' });
    }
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
