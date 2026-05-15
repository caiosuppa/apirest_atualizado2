const express = require('express');
const rateLimit = require("express-rate-limit");

const connectDatabase = require('./config/database');
const Pessoa = require('./models/Pessoa');

const app = express();
const PORT = 3001;
const url = "http://localhost:3000/pessoas";

const limiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 5, 
  message: "Muitas requisições, tente novamente depois. Caio RGM 2437464"
});

app.use(limiter);
app.use(express.json());

// --- SUAS ROTAS ANTIGAS ---

app.get('/', (req, res) => {
  res.json({ mensagem: 'API REST em Node.js com Express.' });
});

app.get('/pessoas', async (req, res) => {
  try {
    const pessoas = await Pessoa.find();
    res.status(200).json(pessoas);
  } catch (error) {
    res.status(500).json({
      mensagem: 'Erro ao buscar pessoas.',
      erro: error.message,
    });
  }
});

// --- ADICIONE O POST AQUI (Se você já tiver ele) ---
app.post('/pessoas', async (req, res) => {
  try {
    const { nome, curso } = req.body;
    if (!nome || !curso) {
      return res.status(400).json({ mensagem: 'Os campos nome e curso sao obrigatorios.' });
    }
    const novaPessoa = await Pessoa.create({ nome, curso });
    res.status(201).json(novaPessoa);
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao cadastrar pessoa.', erro: error.message });
  }
});


// =======================================================
//   NOVO: AQUI VOCÊ ACRESCENTA OS MÉTODOS PUT E DELETE
// =======================================================

// ROTA PUT - ATUALIZAR
app.put('/pessoas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, curso } = req.body;

    if (!nome || !curso) {
      return res.status(400).json({
        mensagem: 'Os campos nome e curso sao obrigatorios para atualizacao.',
      });
    }

    // No Mongoose usamos findById para buscar pelo ID do MongoDB (_id)
    const pessoa = await Pessoa.findById(id);

    if (!pessoa) {
      return res.status(404).json({
        mensagem: 'Pessoa nao encontrada.',
      });
    }

    // Atualiza os campos no objeto do Mongoose e salva
    pessoa.nome = nome;
    pessoa.curso = curso;
    await pessoa.save();

    res.status(200).json(pessoa);
  } catch (error) {
    res.status(500).json({
      mensagem: 'Erro ao atualizar pessoa.',
      erro: error.message,
    });
  }
});

// ROTA DELETE - EXCLUIR
app.delete('/pessoas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // No Mongoose, podemos buscar e deletar direto em uma linha
    const pessoaDeletada = await Pessoa.findByIdAndDelete(id);

    if (!pessoaDeletada) {
      return res.status(404).json({
        mensagem: 'Pessoa nao encontrada.',
      });
    }

    res.status(200).json({
      mensagem: 'Pessoa deletada com sucesso.',
    });
  } catch (error) {
    res.status(500).json({
      mensagem: 'Erro ao deletar pessoa.',
      erro: error.message,
    });
  }
});

// =======================================================


// --- INICIALIZAÇÃO DO SERVIDOR ---
async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Nao foi possivel iniciar a aplicacao.', error.message);
  }
}

startServer();