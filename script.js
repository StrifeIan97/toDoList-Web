const form = document.getElementById("formTarefa");
const pendentesDiv = document.getElementById("pendentes");
const concluidasDiv = document.getElementById("concluidas");
const buscaInput = document.getElementById("busca");

let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
let filtro = "";

function salvar() {
  localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

function renderizar() {
  pendentesDiv.innerHTML = "";
  concluidasDiv.innerHTML = "";

  tarefas
    .filter(t => 
      t.titulo.toLowerCase().includes(filtro) ||
      (t.descricao && t.descricao.toLowerCase().includes(filtro))
    )
    .forEach(t => {
      const div = document.createElement("div");
      div.className = "tarefa";

      let conteudo = `
        <div>
          <strong>${t.titulo}</strong><br>
          <small>${t.descricao || ""}</small>
        </div>
        <div class="acoes">
          ${t.status === "pendente" ? `<button onclick="concluir(${t.id})">✔</button>` : ""}
          <button onclick="editar(${t.id})">✎</button>
          <button onclick="remover(${t.id})">🗑</button>
        </div>
      `;

      if (t.editando) {
        conteudo = `
          <div style="flex:1; margin-right:10px;">
            <input type="text" id="editTitulo-${t.id}" value="${t.titulo}" style="width:100%; margin-bottom:5px;">
            <textarea id="editDesc-${t.id}" style="width:100%;">${t.descricao || ""}</textarea>
          </div>
          <div class="acoes">
            <button onclick="salvarEdicao(${t.id})">💾</button>
            <button onclick="cancelarEdicao(${t.id})">✖</button>
          </div>
        `;
      }

      div.innerHTML = conteudo;

      if (t.status === "pendente") {
        pendentesDiv.appendChild(div);
      } else {
        concluidasDiv.appendChild(div);
      }
    });
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const titulo = document.getElementById("titulo").value.trim();
  const descricao = document.getElementById("descricao").value.trim();
  if (!titulo) return alert("O título é obrigatório!");
  const nova = {
    id: Date.now(),
    titulo,
    descricao,
    status: "pendente",
    editando: false
  };
  tarefas.push(nova);
  salvar();
  renderizar();
  form.reset();
});

window.concluir = function(id) {
  const tarefa = tarefas.find(t => t.id === id);
  if (tarefa) {
    tarefa.status = "concluído";
    salvar();
    renderizar();
  }
};

window.remover = function(id) {
  tarefas = tarefas.filter(t => t.id !== id);
  salvar();
  renderizar();
};

window.editar = function(id) {
  const tarefa = tarefas.find(t => t.id === id);
  if (tarefa) {
    tarefa.editando = true;
    renderizar();
  }
};

window.salvarEdicao = function(id) {
  const tarefa = tarefas.find(t => t.id === id);
  if (tarefa) {
    const novoTitulo = document.getElementById(`editTitulo-${id}`).value.trim();
    const novaDesc = document.getElementById(`editDesc-${id}`).value.trim();
    if (!novoTitulo) return alert("O título não pode ser vazio!");
    tarefa.titulo = novoTitulo;
    tarefa.descricao = novaDesc;
    tarefa.editando = false;
    salvar();
    renderizar();
  }
};

window.cancelarEdicao = function(id) {
  const tarefa = tarefas.find(t => t.id === id);
  if (tarefa) {
    tarefa.editando = false;
    renderizar();
  }
};

buscaInput.addEventListener("input", e => {
  filtro = e.target.value.toLowerCase();
  renderizar();
});

renderizar();
