const form = document.getElementById('form');
const lista = document.getElementById('lista');

let agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];

// 🗺️ iniciar mapa
const map = L.map('map').setView([-23.5505, -46.6333], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

let markers = [];

function salvarDados() {
  localStorage.setItem('agendamentos', JSON.stringify(agendamentos));
}

// 🔥 converter endereço em coordenadas
async function buscarCoordenadas(endereco) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(endereco)}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.length > 0) {
    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon)
    };
  }

  return null;
}

// limpar marcadores
function limparMarcadores() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

// renderizar lista + mapa
function render() {
  lista.innerHTML = '';
  limparMarcadores();

  agendamentos.forEach((item, index) => {
    const li = document.createElement('li');

    li.className = 'list-group-item d-flex justify-content-between align-items-center';

    const enderecoEncoded = encodeURIComponent(item.endereco || '');
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${enderecoEncoded}`;

    li.innerHTML = `
      <div>
        <strong>${item.nome}</strong><br>
        📅 ${item.data} ⏰ ${item.hora}<br>
        📍 ${item.endereco || 'Sem endereço'}
      </div>

      <div class="d-flex gap-2">
        ${item.endereco ? `
          <a href="${mapsUrl}" target="_blank" class="btn btn-success btn-sm">
            Ir
          </a>
        ` : ''}

        <button class="btn btn-danger btn-sm" onclick="remover(${index})">
          ❌
        </button>
      </div>
    `;

    lista.appendChild(li);

    // 📍 se tiver coordenadas, cria marcador
    if (item.lat && item.lon) {
      const marker = L.marker([item.lat, item.lon])
        .addTo(map)
        .bindPopup(`<strong>${item.nome}</strong><br>${item.endereco}`);

      markers.push(marker);
    }
  });
}

// adicionar agendamento
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const nome = document.getElementById('nome').value;
  const data = document.getElementById('data').value;
  const hora = document.getElementById('hora').value;
  const endereco = document.getElementById('endereco').value;

  let lat = null;
  let lon = null;

  if (endereco) {
    const coords = await buscarCoordenadas(endereco);

    if (coords) {
      lat = coords.lat;
      lon = coords.lon;
    } else {
      alert('Endereço não encontrado 😢');
    }
  }

  agendamentos.push({ nome, data, hora, endereco, lat, lon });

  salvarDados();
  render();
  form.reset();
});

function remover(index) {
  agendamentos.splice(index, 1);
  salvarDados();
  render();
}

render();