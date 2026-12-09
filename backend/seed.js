require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db/mysql');

async function seed() {
  try {
    const [usuario] = await db.query('SELECT id FROM usuarios WHERE email = ?', ['admin@biblioteca.com']);
    if (usuario.length === 0) {
      const hash = await bcrypt.hash('Admin123!', 10);
      await db.query(
        'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
        ['Administrador', 'admin@biblioteca.com', hash]
      );
    }

    await db.query(
      `INSERT IGNORE INTO categorias (id, nome, descricao) VALUES
       (1, 'Ficção', 'Romances e obras de ficção'),
       (2, 'Tecnologia', 'Programação e ciência da computação'),
       (3, 'História', 'História geral e regional')`
    );

    await db.query(
      `INSERT IGNORE INTO livros (id, titulo, autor, isbn, ano_publicacao, paginas, disponivel, categoria_id) VALUES
       (1, 'Dom Casmurro', 'Machado de Assis', '9788535910263', '1899-01-01', 256, TRUE, 1),
       (2, 'Estrutura de Dados em Java', 'Autor Técnico', '9780000000002', '2024-03-10', 420, TRUE, 2)`
    );
    console.log('Dados iniciais inseridos. Login: admin@biblioteca.com / Admin123!');
  } catch (error) {
    console.error('Erro ao carregar dados iniciais:', error.message);
  } finally {
    await db.end();
  }
}

seed();
